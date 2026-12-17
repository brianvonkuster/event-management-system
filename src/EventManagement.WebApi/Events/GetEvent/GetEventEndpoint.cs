namespace EventManagement.WebApi.Events.GetEvent;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class GetEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapGet("/{eventId:guid}", Handle);
	}

	/// <summary>Gets one event.</summary>
	/// <param name="eventId">The event's id.</param>
	/// <response code="200">The event.</response>
	/// <response code="404">There is no event with this id.</response>
	private static Results<Ok<EventResponse>, NotFound> Handle(Guid eventId, EventStore store)
	{
		return store.Events.TryGetValue(eventId, out var storedEvent)
			? TypedResults.Ok(EventResponse.From(storedEvent))
			: TypedResults.NotFound();
	}
}
