namespace EventManagement.WebApi.Events;

using EventManagement.WebApi.Events.CreateEvent;
using EventManagement.WebApi.Events.DeleteEvent;
using EventManagement.WebApi.Events.GetEvent;
using EventManagement.WebApi.Events.GetEvents;
using EventManagement.WebApi.Events.UpdateEvent;

internal static class EventEndpoints
{
	public static void MapEventEndpoints(this RouteGroupBuilder api)
	{
		var events = api.MapGroup("/events").WithTags("Events");

		GetEventsEndpoint.Map(events);
		GetEventEndpoint.Map(events);
		CreateEventEndpoint.Map(events);
		UpdateEventEndpoint.Map(events);
		DeleteEventEndpoint.Map(events);
	}
}
