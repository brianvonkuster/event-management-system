namespace EventManagement.WebApi.Tests.Data;

using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Http;

internal sealed class ExclusiveStoreFilterTests
{
	// ASP.NET Core creates a new filter for each request, so what they share has to be in the store
	private ExclusiveStoreFilter firstFilter = null!;
	private ExclusiveStoreFilter secondFilter = null!;

	[SetUp]
	public void SetUpFilters()
	{
		var store = new EventStore();
		this.firstFilter = new ExclusiveStoreFilter(store);
		this.secondFilter = new ExclusiveStoreFilter(store);
	}

	[Test]
	public async Task InvokeAsync_OtherHandlerIsRunning_WaitsUntilItIsDone()
	{
		// Arrange
		var firstHandler = new TaskCompletionSource<object?>();
		var firstRequest = Invoke(this.firstFilter, () => firstHandler.Task);
		var secondHandlerRan = false;

		// Act
		var secondRequest = Invoke(this.secondFilter, () =>
		{
			secondHandlerRan = true;
			return Task.FromResult<object?>(null);
		});
		var secondHandlerRanEarly = secondHandlerRan;
		firstHandler.SetResult(null);
		await Task.WhenAll(firstRequest, secondRequest);

		// Assert
		secondHandlerRanEarly.Should().BeFalse();
		secondHandlerRan.Should().BeTrue();
	}

	[Test]
	public void InvokeAsync_OtherHandlerFailed_RunsAtOnce()
	{
		// Arrange
		var failedRequest = Invoke(this.firstFilter, () => Task.FromException<object?>(new InvalidOperationException()));

		// Act
		var nextRequest = Invoke(this.secondFilter, () => Task.FromResult<object?>(null));

		// Assert
		failedRequest.IsFaulted.Should().BeTrue();
		nextRequest.IsCompletedSuccessfully.Should().BeTrue();
	}

	private static Task<object?> Invoke(ExclusiveStoreFilter filter, Func<Task<object?>> handler)
	{
		var context = EndpointFilterInvocationContext.Create(new DefaultHttpContext());

		return filter.InvokeAsync(context, _ => new ValueTask<object?>(handler())).AsTask();
	}
}
