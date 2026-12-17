namespace EventManagement.WebApi.Tests.Registrations.UnregisterAttendee;

using System.Net;

internal sealed class UnregisterAttendeeApiTests : ApiTestBase
{
	[Test]
	public async Task UnregisterAttendee_ExistingRegistration_Returns204AndRemovesOnlyThatOne()
	{
		// Arrange
		var storedEvent = this.Store.AddEvent();
		var registrationId = storedEvent.AddRegistration("Ada").Id;
		storedEvent.AddRegistration("Grace");

		// Act
		using var response = await this.Client.DeleteAsync(
			$"/api/events/{storedEvent.Id}/registrations/{registrationId}");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NoContent);
		storedEvent.RegistrationsByEmail.Values.Select(registration => registration.Name).Should().Equal("Grace");
	}

	[Test]
	public async Task UnregisterAttendee_PastEvent_Returns204()
	{
		// Arrange
		var pastEvent = this.Store.AddEvent(startsAt: TestData.Now.AddDays(-1));
		var registrationId = pastEvent.AddRegistration("Ada").Id;

		// Act
		using var response = await this.Client.DeleteAsync(
			$"/api/events/{pastEvent.Id}/registrations/{registrationId}");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NoContent);
	}

	[Test]
	public async Task UnregisterAttendee_RegistrationOfAnotherEvent_Returns404AndKeepsIt()
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;
		var otherEvent = this.Store.AddEvent();
		var otherRegistrationId = otherEvent.AddRegistration("Ada").Id;

		// Act
		using var response = await this.Client.DeleteAsync(
			$"/api/events/{eventId}/registrations/{otherRegistrationId}");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
		otherEvent.RegistrationsByEmail.Should().HaveCount(1);
	}

	[Test]
	public async Task UnregisterAttendee_UnknownEvent_Returns404()
	{
		// Act
		using var response = await this.Client.DeleteAsync(
			$"/api/events/{Guid.NewGuid()}/registrations/{Guid.NewGuid()}");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
	}
}
