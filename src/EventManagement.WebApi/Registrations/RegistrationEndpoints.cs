namespace EventManagement.WebApi.Registrations;

using EventManagement.WebApi.Registrations.GetRegistrations;
using EventManagement.WebApi.Registrations.RegisterAttendee;
using EventManagement.WebApi.Registrations.UnregisterAttendee;

internal static class RegistrationEndpoints
{
	public static void MapRegistrationEndpoints(this RouteGroupBuilder api)
	{
		var registrations = api.MapGroup("/events/{eventId:guid}/registrations").WithTags("Registrations");

		GetRegistrationsEndpoint.Map(registrations);
		RegisterAttendeeEndpoint.Map(registrations);
		UnregisterAttendeeEndpoint.Map(registrations);
	}
}
