namespace EventManagement.WebApi.Tests.Registrations.RegisterAttendee;

using System.Net;
using System.Net.Http.Json;
using EventManagement.WebApi.Data;
using EventManagement.WebApi.Registrations;

internal sealed class RegisterAttendeeApiTests : ApiTestBase
{
	[Test]
	public async Task RegisterAttendee_ValidRequest_Returns201AndStoresRegistration()
	{
		// Arrange
		var storedEvent = this.Store.AddEvent();

		// Act
		using var response = await this.RegisterAsync(storedEvent.Id, " Ada Lovelace ", " ada@example.com ");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.Created);
		var registration = storedEvent.RegistrationsByEmail.Values.Single();
		registration.Should().Be(
			new Registration(registration.Id, "Ada Lovelace", "ada@example.com", TestData.Now));
		(await response.Content.ReadFromJsonAsync<RegistrationResponse>()).Should()
			.Be(new RegistrationResponse(registration.Id, "Ada Lovelace", "ada@example.com", TestData.Now));
	}

	[Test]
	public async Task RegisterAttendee_AlreadyRegistered_Returns400ForEmail()
	{
		// Arrange
		var storedEvent = this.Store.AddEvent();
		var existingRegistration = storedEvent.AddRegistration("Ada");

		// Act
		using var response = await this.RegisterAsync(storedEvent.Id, "Someone else", "ada@example.com");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
		(await ReadErrorsAsync(response)).Keys.Should().Equal("email");
		storedEvent.RegistrationsByEmail.Values.Should().Equal(existingRegistration);
	}

	[Test]
	public async Task RegisterAttendee_FullEvent_Returns400ForTheEvent()
	{
		// Arrange
		var fullEvent = this.Store.AddEvent(maxCapacity: 1, registeredCount: 1);

		// Act
		using var response = await this.RegisterAsync(fullEvent.Id, "Ada", "ada@example.com");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
		(await ReadErrorsAsync(response)).Keys.Should().Equal("eventId");
		fullEvent.RegistrationsByEmail.Should().HaveCount(1);
	}

	[TestCase("")]
	[TestCase("null")]
	public async Task RegisterAttendee_EmptyBody_Returns400(string body)
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;
		using var content = new StringContent(body, mediaType: new("application/json"));

		// Act
		using var response = await this.Client.PostAsync($"/api/events/{eventId}/registrations", content);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
	}

	[Test]
	public async Task RegisterAttendee_ManyPeopleAtOnce_NeverExceedsCapacity()
	{
		// Arrange
		const int PeoplePerEvent = 10;
		var events = Enumerable.Range(0, 100).Select(_ => this.Store.AddEvent(maxCapacity: 1)).ToList();

		// Act
		var responses = await Task.WhenAll(
			from storedEvent in events
			from personNumber in Enumerable.Range(1, PeoplePerEvent)
			select this.RegisterAsync(storedEvent.Id, "Person", $"person{personNumber}@example.com"));

		// Assert
		responses.Count(response => response.StatusCode == HttpStatusCode.Created).Should().Be(events.Count);
		events.Should().OnlyContain(storedEvent => storedEvent.RegistrationsByEmail.Count == 1);
	}

	[Test]
	public async Task RegisterAttendee_UnknownEvent_Returns404()
	{
		// Act
		using var response = await this.RegisterAsync(Guid.NewGuid(), "Ada", "ada@example.com");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
	}

	[Test]
	public async Task RegisterAttendee_LongestNameAndEmail_Returns201()
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;

		// Act
		using var response = await this.RegisterAsync(eventId, new string('a', 100), EmailOfLength(254));

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.Created);
	}

	[TestCaseSource(nameof(RefusedFields))]
	public async Task RegisterAttendee_InvalidField_Returns400ForThatField(string? name, string? email, string expectedField)
	{
		// Arrange
		var storedEvent = this.Store.AddEvent();

		// Act
		using var response = await this.RegisterAsync(storedEvent.Id, name, email);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
		var errors = await ReadErrorsAsync(response);
		errors.Should().ContainSingle().Which.Key.Should().Be(expectedField);
		errors[expectedField].Should().ContainSingle();
		storedEvent.RegistrationsByEmail.Should().BeEmpty();
	}

	private static IEnumerable<TestCaseData> RefusedFields()
	{
		yield return Case("no name", null, "ada@example.com", "name");
		yield return Case("blank name", "  ", "ada@example.com", "name");
		yield return Case("name too long", new string('a', 101), "ada@example.com", "name");
		yield return Case("no email", "Ada", null, "email");
		yield return Case("blank email", "Ada", "  ", "email");
		yield return Case("email without an at sign", "Ada", "ada.example.com", "email");
		yield return Case("email too long", "Ada", EmailOfLength(255), "email");
	}

	private static TestCaseData Case(string caseName, string? name, string? email, string expectedField) =>
		new TestCaseData(name, email, expectedField).SetArgDisplayNames(caseName);

	private static string EmailOfLength(int length) => "@example.com".PadLeft(length, 'a');

	private Task<HttpResponseMessage> RegisterAsync(Guid eventId, string? name, string? email) =>
		this.Client.PostAsJsonAsync($"/api/events/{eventId}/registrations", new { name, email });
}
