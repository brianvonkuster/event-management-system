namespace EventManagement.WebApi.Tests.Registrations.GetRegistrations;

using System.Net;
using System.Net.Http.Json;
using EventManagement.WebApi.Registrations;

internal sealed class GetRegistrationsApiTests : ApiTestBase
{
	[Test]
	public async Task GetRegistrations_DifferentTimes_ReturnsOldestFirst()
	{
		// Arrange
		var storedEvent = this.Store.AddEvent();
		var newest = storedEvent.AddRegistration("Newest", TestData.Now);
		var oldest = storedEvent.AddRegistration("Oldest", TestData.Now.AddHours(-2));
		var middle = storedEvent.AddRegistration("Middle", TestData.Now.AddHours(-1));

		// Act
		var registrations = await this.GetRegistrationsAsync(storedEvent.Id);

		// Assert
		registrations.Should().Equal(
			new RegistrationResponse(oldest.Id, "Oldest", "Oldest@example.com", TestData.Now.AddHours(-2)),
			new RegistrationResponse(middle.Id, "Middle", "Middle@example.com", TestData.Now.AddHours(-1)),
			new RegistrationResponse(newest.Id, "Newest", "Newest@example.com", TestData.Now));
	}

	[Test]
	public async Task GetRegistrations_SameTime_KeepsFixedOrder()
	{
		// Arrange
		var eventId = this.Store.AddEvent(maxCapacity: 20, registeredCount: 20).Id;

		// Act
		var registrations = await this.GetRegistrationsAsync(eventId);

		// Assert
		registrations.Should().HaveCount(20).And.BeInAscendingOrder(registration => registration.Id);
	}

	[Test]
	public async Task GetRegistrations_NobodyRegistered_ReturnsEmptyList()
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;

		// Act
		var registrations = await this.GetRegistrationsAsync(eventId);

		// Assert
		registrations.Should().BeEmpty();
	}

	[Test]
	public async Task GetRegistrations_UnknownEvent_Returns404()
	{
		// Act
		using var response = await this.Client.GetAsync($"/api/events/{Guid.NewGuid()}/registrations");

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
	}

	private Task<RegistrationResponse[]?> GetRegistrationsAsync(Guid eventId) =>
		this.Client.GetFromJsonAsync<RegistrationResponse[]>($"/api/events/{eventId}/registrations");
}
