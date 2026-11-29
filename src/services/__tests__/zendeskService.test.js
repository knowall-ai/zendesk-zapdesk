import { postTipComment } from "../zendeskService";

describe("postTipComment", () => {
  const mockClient = {
    request: jest.fn().mockResolvedValue({}),
    invoke: jest.fn().mockResolvedValue({}),
  };

  const ticketId = "12345";
  const amount = 1000;
  const agentName = "Alice Agent";
  const message = "Great support!";
  const lightningAddress = "alice@ln.example.com";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("sends a correctly formatted request with public comment flag", async () => {
    await postTipComment(
      mockClient,
      ticketId,
      amount,
      agentName,
      message,
      lightningAddress,
      true
    );

    expect(mockClient.request).toHaveBeenCalledTimes(1);
    const requestArgs = mockClient.request.mock.calls[0][0];
    expect(requestArgs.url).toBe(`/api/v2/tickets/${ticketId}.json`);
    expect(requestArgs.type).toBe("PUT");
    expect(requestArgs.contentType).toBe("application/json");
    // Verify that the payload is an object, not a JSON string
    expect(requestArgs.data).toEqual({
      ticket: {
        comment: {
          body: `Tip: ${amount} sats\nAgent: ${agentName}\nMessage: ${message}\nLightning Address: ${lightningAddress}`,
          public: true,
        },
      },
    });
  });

  it("defaults to a private comment when isPublic is false", async () => {
    await postTipComment(
      mockClient,
      ticketId,
      amount,
      agentName,
      "",
      lightningAddress,
      false
    );

    const requestArgs = mockClient.request.mock.calls[0][0];
    expect(requestArgs.data.ticket.comment.public).toBe(false);
    expect(requestArgs.data.ticket.comment.body).toContain("(none)");
  });

  it("invokes a notification after successful posting", async () => {
    await postTipComment(
      mockClient,
      ticketId,
      amount,
      agentName,
      message,
      lightningAddress,
      false
    );

    expect(mockClient.invoke).toHaveBeenCalledWith(
      "notify",
      `Thanks! Your tip of ${amount} sats has been recorded on the ticket.`
    );
  });
});