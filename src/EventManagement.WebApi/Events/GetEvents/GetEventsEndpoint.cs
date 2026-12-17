namespace EventManagement.WebApi.Events.GetEvents;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class GetEventsEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapGet("/", Handle);
	}

	/// <summary>Lists all events, earliest first.</summary>
	/// <response code="200">Past and upcoming events. Empty when there are none.</response>
	private static Ok<EventListItem[]> Handle(EventStore store)
	{
		var listItems = store.Events.Values
			.OrderBy(storedEvent => storedEvent.StartsAt)
			.ThenBy(storedEvent => storedEvent.Id)
			.Select(storedEvent => new EventListItem(
				storedEvent.Id,
				storedEvent.Title,
				storedEvent.StartsAt,
				storedEvent.MaxCapacity,
				storedEvent.RegistrationsByEmail.Count))
			.ToArray();

		return TypedResults.Ok(listItems);
	}
}
