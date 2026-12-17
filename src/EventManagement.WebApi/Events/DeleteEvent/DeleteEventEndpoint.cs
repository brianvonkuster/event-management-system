namespace EventManagement.WebApi.Events.DeleteEvent;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class DeleteEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapDelete("/{eventId:guid}", Handle);
	}

	/// <summary>Deletes an event and its registrations.</summary>
	/// <param name="eventId">The event's id.</param>
	/// <response code="204">The event is deleted.</response>
	/// <response code="404">There is no event with this id.</response>
	private static Results<NoContent, NotFound> Handle(Guid eventId, EventStore store)
	{
		return store.Events.Remove(eventId) ? TypedResults.NoContent() : TypedResults.NotFound();
	}
}
