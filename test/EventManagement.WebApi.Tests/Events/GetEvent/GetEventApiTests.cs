namespace EventManagement.WebApi.Tests.Events.GetEvent;

using System.Net;
using System.Net.Http.Json;
using EventManagement.WebApi.Events;

internal sealed class GetEventApiTests : ApiTestBase
{
	[Test]
	public async Task GetEvent_ExistingEvent_ReturnsEveryField()
	{
		// Arrange
		var eventId = this.Store.AddEvent(maxCapacity: 30, registeredCount: 2).Id;

		// Act
		var foundEvent = await this.Client.GetFromJsonAsync<EventResponse>($"/api/events/{eventId}");

		// Assert
		foundEvent.Should().Be(
			new EventResponse(eventId, "Product launch", "Doors open at six.", TestData.Now.AddDays(1), 30, 2));
	}

	[TestCase("5f0c9a3e-3c0b-4a53-9c43-0d0f7a3f2f11")]
	[TestCase("not-an-id")]
	public async Task GetEvent_UnknownEvent_Returns404(string eventId)
	{
		// Act
		using var response = await this.Client.GetAsync($"/api/events/{eventId}");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
	}
}
