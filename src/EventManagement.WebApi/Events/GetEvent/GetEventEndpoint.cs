namespace EventManagement.WebApi.Events.GetEvent;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class GetEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapGet("/{eventId:guid}", Handle).WithSummary("Gets one event.");
	}

	private static Results<Ok<EventResponse>, NotFound> Handle(Guid eventId, EventStore store)
	{
		return store.Events.TryGetValue(eventId, out var storedEvent)
			? TypedResults.Ok(EventResponse.From(storedEvent))
			: TypedResults.NotFound();
	}
}
