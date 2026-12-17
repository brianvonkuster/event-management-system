namespace EventManagement.WebApi.Registrations.GetRegistrations;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class GetRegistrationsEndpoint
{
	public static void Map(RouteGroupBuilder registrations)
	{
		registrations.MapGet("/", Handle).WithSummary("Lists the people registered for an event, oldest first.");
	}

	private static Results<Ok<RegistrationResponse[]>, NotFound> Handle(Guid eventId, EventStore store)
	{
		if (!store.Events.TryGetValue(eventId, out var storedEvent))
		{
			return TypedResults.NotFound();
		}

		var registrations = storedEvent.RegistrationsByEmail.Values
			.OrderBy(registration => registration.RegisteredAt)
			.ThenBy(registration => registration.Id)
			.Select(RegistrationResponse.From)
			.ToArray();

		return TypedResults.Ok(registrations);
	}
}
