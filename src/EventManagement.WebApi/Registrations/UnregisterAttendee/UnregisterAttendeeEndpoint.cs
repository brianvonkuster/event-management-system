namespace EventManagement.WebApi.Registrations.UnregisterAttendee;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class UnregisterAttendeeEndpoint
{
	public static void Map(RouteGroupBuilder registrations)
	{
		registrations.MapDelete("/{registrationId:guid}", Handle);
	}

	/// <summary>Removes someone from an event.</summary>
	/// <param name="eventId">The event's id.</param>
	/// <param name="registrationId">The registration's id, from the list of registrations.</param>
	/// <response code="204">The person is no longer registered.</response>
	/// <response code="404">There is no event or registration with this id.</response>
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
