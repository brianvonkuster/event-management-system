namespace EventManagement.WebApi.Tests.Events.UpdateEvent;

using System.Net;
using System.Net.Http.Json;
using EventManagement.WebApi.Events;

internal sealed class UpdateEventApiTests : ApiTestBase
{
	[Test]
	public async Task UpdateEvent_ValidRequest_ChangesEveryFieldAndKeepsRegistrations()
	{
		// Arrange
		var storedEvent = this.Store.AddEvent(registeredCount: 2);
		var body = TestData.EventBody("New title", "New text.", TestData.Now.AddDays(9), 50);

		// Act
		using var response = await this.Client.PutAsJsonAsync($"/api/events/{storedEvent.Id}", body);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.OK);
		var expectedEvent =
			new EventResponse(storedEvent.Id, "New title", "New text.", TestData.Now.AddDays(9), 50, 2);
		EventResponse.From(storedEvent).Should().Be(expectedEvent);
		(await response.Content.ReadFromJsonAsync<EventResponse>()).Should().Be(expectedEvent);
	}

	[Test]
	public async Task UpdateEvent_DateWithOffset_IsStoredInUtc()
	{
		// Arrange
		var storedEvent = this.Store.AddEvent();
		var eveningInChicago = new DateTimeOffset(2030, 7, 1, 19, 0, 0, TimeSpan.FromHours(-5));

		// Act
		using var response = await this.Client.PutAsJsonAsync(
			$"/api/events/{storedEvent.Id}",
			TestData.EventBody(startsAt: eveningInChicago));

		// Assert
		storedEvent.StartsAt.Offset.Should().Be(TimeSpan.Zero);
		storedEvent.StartsAt.DateTime.Should().Be(new DateTime(2030, 7, 2, 0, 0, 0));
	}

	[Test]
	public async Task UpdateEvent_UnknownEvent_Returns404()
	{
		// Act
		using var response = await this.Client.PutAsJsonAsync($"/api/events/{Guid.NewGuid()}", TestData.EventBody());

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
	}

	[TestCaseSource(typeof(EventFieldCases), nameof(EventFieldCases.Accepted))]
	public async Task UpdateEvent_FieldAtItsLimit_Returns200(object body)
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;

		// Act
		using var response = await this.Client.PutAsJsonAsync($"/api/events/{eventId}", body);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.OK);
	}

	[TestCaseSource(typeof(EventFieldCases), nameof(EventFieldCases.Refused))]
	public async Task UpdateEvent_InvalidField_Returns400ForThatField(object body, string expectedField)
	{
		// Arrange
		var storedEvent = this.Store.AddEvent();
		var eventBefore = EventResponse.From(storedEvent);

		// Act
		using var response = await this.Client.PutAsJsonAsync($"/api/events/{storedEvent.Id}", body);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
		var errors = await ReadErrorsAsync(response);
		errors.Should().ContainSingle().Which.Key.Should().Be(expectedField);
		EventResponse.From(storedEvent).Should().Be(eventBefore);
	}

	[Test]
	public async Task UpdateEvent_CapacityBelowRegistered_Returns400AndKeepsCapacity()
	{
		// Arrange
		var storedEvent = this.Store.AddEvent(maxCapacity: 10, registeredCount: 3);

		// Act
		using var response = await this.Client.PutAsJsonAsync(
			$"/api/events/{storedEvent.Id}",
			TestData.EventBody(maxCapacity: 2));

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
		(await ReadErrorsAsync(response)).Keys.Should().Equal("maxCapacity");
		storedEvent.MaxCapacity.Should().Be(10);
	}

	[Test]
	public async Task UpdateEvent_CapacityLoweredWhileSomeoneRegisters_NeverDropsBelowRegistered()
	{
		// Arrange
		var events = Enumerable.Range(0, 300)
			.Select(_ => this.Store.AddEvent(maxCapacity: 2, registeredCount: 1))
			.ToList();

		// Act
		await Task.WhenAll(events.SelectMany(storedEvent => new[]
		{
			this.Client.PutAsJsonAsync($"/api/events/{storedEvent.Id}", TestData.EventBody(maxCapacity: 1)),
			this.Client.PostAsJsonAsync(
				$"/api/events/{storedEvent.Id}/registrations",
				new { name = "Ada", email = "ada@example.com" }),
		}));

		// Assert
		events.Should().OnlyContain(storedEvent => storedEvent.RegistrationsByEmail.Count <= storedEvent.MaxCapacity);
	}

	[TestCaseSource(typeof(EventFieldCases), nameof(EventFieldCases.UnreadableBodies))]
	public async Task UpdateEvent_UnreadableBody_Returns400(string body)
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;
		using var content = new StringContent(body, mediaType: new("application/json"));

		// Act
		using var response = await this.Client.PutAsync($"/api/events/{eventId}", content);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
	}
}
