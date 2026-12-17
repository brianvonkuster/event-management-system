namespace EventManagement.WebApi.Tests.Events.CreateEvent;

using System.Net;
using System.Net.Http.Json;
using EventManagement.WebApi.Events;

internal sealed class CreateEventApiTests : ApiTestBase
{
	[Test]
	public async Task CreateEvent_ValidRequest_Returns201AndStoresEveryField()
	{
		// Arrange
		var body = TestData.EventBody("  Team offsite ", "Bring a coat.", TestData.Now.AddDays(3), 25);

		// Act
		using var response = await this.Client.PostAsJsonAsync("/api/events", body);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.Created);
		var storedEvent = this.Store.Events.Values.Single();
		EventResponse.From(storedEvent).Should().Be(
			new EventResponse(storedEvent.Id, "Team offsite", "Bring a coat.", TestData.Now.AddDays(3), 25, 0));
		response.Headers.Location!.ToString().Should().Be($"/api/events/{storedEvent.Id}");
		var createdEvent = await response.Content.ReadFromJsonAsync<EventResponse>();
		createdEvent.Should().Be(EventResponse.From(storedEvent));
	}

	[Test]
	public async Task CreateEvent_DateWithOffset_IsStoredInUtc()
	{
		// Arrange
		var eveningInChicago = new DateTimeOffset(2030, 7, 1, 19, 0, 0, TimeSpan.FromHours(-5));

		// Act
		using var response = await this.Client.PostAsJsonAsync(
			"/api/events",
			TestData.EventBody(startsAt: eveningInChicago));

		// Assert
		var startsAt = this.Store.Events.Values.Single().StartsAt;
		startsAt.Offset.Should().Be(TimeSpan.Zero);
		startsAt.DateTime.Should().Be(new DateTime(2030, 7, 2, 0, 0, 0));
	}

	[TestCaseSource(typeof(EventFieldCases), nameof(EventFieldCases.Accepted))]
	public async Task CreateEvent_FieldAtItsLimit_Returns201(object body)
	{
		// Act
		using var response = await this.Client.PostAsJsonAsync("/api/events", body);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.Created);
	}

	[TestCaseSource(typeof(EventFieldCases), nameof(EventFieldCases.Refused))]
	public async Task CreateEvent_InvalidField_Returns400ForThatField(object body, string expectedField)
	{
		// Act
		using var response = await this.Client.PostAsJsonAsync("/api/events", body);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
		var errors = await ReadErrorsAsync(response);
		errors.Should().ContainSingle().Which.Key.Should().Be(expectedField);
		errors[expectedField].Should().ContainSingle();
		this.Store.Events.Should().BeEmpty();
	}

	[TestCaseSource(typeof(EventFieldCases), nameof(EventFieldCases.UnreadableBodies))]
	public async Task CreateEvent_UnreadableBody_Returns400(string body)
	{
		// Arrange
		using var content = new StringContent(body, mediaType: new("application/json"));

		// Act
		using var response = await this.Client.PostAsync("/api/events", content);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
	}
}
