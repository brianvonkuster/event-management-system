namespace EventManagement.WebApi.Data;

/// <summary>Every event and its registrations, in memory. Validators and handlers inject it and use it directly.</summary>
internal sealed class EventStore
{
	public Dictionary<Guid, Event> Events { get; } = [];

	/// <summary>Gets the gate that <see cref="ExclusiveStoreFilter"/> holds while a validator and its handler run.</summary>
	public SemaphoreSlim Gate { get; } = new(1, 1);
}
