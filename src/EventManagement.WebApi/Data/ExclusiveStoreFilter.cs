namespace EventManagement.WebApi.Data;

// Lets one request at a time use the store, so that what a validator checked still holds when the handler saves.
// It ends before the response is sent, so a slow client does not keep other requests waiting.
internal sealed class ExclusiveStoreFilter(EventStore store) : IEndpointFilter
{
	public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
	{
		await store.Gate.WaitAsync(context.HttpContext.RequestAborted);
		try
		{
			return await next(context);
		}
		finally
		{
			store.Gate.Release();
		}
	}
}
