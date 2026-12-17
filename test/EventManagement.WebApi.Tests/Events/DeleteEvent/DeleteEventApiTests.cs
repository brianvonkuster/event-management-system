namespace EventManagement.WebApi.Tests.Events.DeleteEvent;

using System.Net;

internal sealed class DeleteEventApiTests : ApiTestBase
{
	[Test]
	public async Task DeleteEvent_ExistingEvent_Returns204AndRemovesOnlyThatEvent()
	{
		// Arrange
		var eventId = this.Store.AddEvent(registeredCount: 1).Id;
		var otherEventId = this.Store.AddEvent().Id;

		// Act
		using var response = await this.Client.DeleteAsync($"/api/events/{eventId}");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NoContent);
		this.Store.Events.Keys.Should().Equal(otherEventId);
	}

	[Test]
	public async Task DeleteEvent_UnknownEvent_Returns404()
	{
		// Act
		using var response = await this.Client.DeleteAsync($"/api/events/{Guid.NewGuid()}");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
	}
}
