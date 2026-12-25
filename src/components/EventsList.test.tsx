
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import EventsList from "./EventsList";
import type { StreamEvent } from "../types/event";

const mockEvents: StreamEvent[] = [
  {
    id: "1",
    timestamp: Date.now(),
    type: "success",
    message: "User logged in",
    value: 80,
  },
  {
    id: "2",
    timestamp: Date.now(),
    type: "warning",
    message: "High memory usage",
    value: 65,
  },
  {
    id: "3",
    timestamp: Date.now(),
    type: "error",
    message: "Server failed",
    value: 20,
  },
];

describe("EventsList", () => {
  it("renders all events", () => {
    render(<EventsList events={mockEvents} />);

    expect(screen.getByText("User logged in")).toBeInTheDocument();
    expect(screen.getByText("High memory usage")).toBeInTheDocument();
    expect(screen.getByText("Server failed")).toBeInTheDocument();
  });

  it("filters events by type", () => {
    render(<EventsList events={mockEvents} />);

    const filter = screen.getByRole("combobox", {
      name: "Filter events",
    });

    fireEvent.change(filter, {
      target: { value: "error" },
    });

    expect(screen.getByText("Server failed")).toBeInTheDocument();
    expect(screen.queryByText("User logged in")).not.toBeInTheDocument();
    expect(screen.queryByText("High memory usage")).not.toBeInTheDocument();
  });

  it("shows an empty state when there are no events", () => {
    render(<EventsList events={[]} />);

    expect(screen.getByText("No events found.")).toBeInTheDocument();
  });

  it("renders malicious messages as text, not HTML", () => {
    const maliciousEvent: StreamEvent = {
      id: "4",
      timestamp: Date.now(),
      type: "error",
      message: '<img src=x onerror="alert(1)" />',
      value: 10,
    };

    const { container } = render(
      <EventsList events={[maliciousEvent]} />
    );

    expect(container.querySelector("img")).toBeNull();

    expect(
      screen.getByText('<img src=x onerror="alert(1)" />')
    ).toBeInTheDocument();
  });
});
