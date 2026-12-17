namespace EventManagement.WebApi.Registrations.UnregisterAttendee;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class UnregisterAttendeeEndpoint
{
	public static void Map(RouteGroupBuilder registrations)
	{
		registrations.MapDelete("/{registrationId:guid}", Handle).WithSummary("Removes someone from an event.");
	}

	private static Results<NoContent, NotFound> Handle(Guid eventId, Guid registrationId, EventStore store)
	{
		if (!store.Events.TryGetValue(eventId, out var storedEvent))
		{
			return TypedResults.NotFound();
		}

		var storedRegistration = storedEvent.RegistrationsByEmail.Values
			.FirstOrDefault(registration => registration.Id == registrationId);
		if (storedRegistration is null)
		{
			return TypedResults.NotFound();
		}

		storedEvent.RegistrationsByEmail.Remove(storedRegistration.Email);

		return TypedResults.NoContent();
	}
}
