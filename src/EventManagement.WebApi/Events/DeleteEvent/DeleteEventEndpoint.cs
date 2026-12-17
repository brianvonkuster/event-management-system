namespace EventManagement.WebApi.Events.DeleteEvent;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class DeleteEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapDelete("/{eventId:guid}", Handle).WithSummary("Deletes an event and its registrations.");
	}

	private static Results<NoContent, NotFound> Handle(Guid eventId, EventStore store)
	{
		return store.Events.Remove(eventId) ? TypedResults.NoContent() : TypedResults.NotFound();
	}
}
