import { screen } from "@testing-library/react";
import { render } from "../../../test/render";
import { RequestsTable } from "./RequestsTable";
import localStorage from "../../utils/localStorage";
import { requests, requestUsers, ticketFields } from "../../apiMocks";

const COLUMN_CONFIG_KEY = "GUIDE_REQUESTS_APP_COLUMN_CONFIG";

const renderTable = (fields: typeof ticketFields) =>
  render(
    <RequestsTable
      onSort={jest.fn()}
      sort={null}
      requests={requests}
      users={requestUsers}
      ticketFields={fields}
      customStatuses={[]}
      customStatusesEnabled={false}
    />
  );

describe("RequestsTable", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      COLUMN_CONFIG_KEY,
      JSON.stringify(["v4", ["subject", "status", "requester"]])
    );
  });

  it("shows the Requester column when ticket fields are available", () => {
    renderTable(ticketFields);

    expect(
      screen.getByRole("columnheader", { name: "Requester" })
    ).toBeInTheDocument();
  });

  it("shows the Requester column when there are no ticket fields", () => {
    // e.g. brand filtering is on and the brand has no end-user-visible forms
    renderTable([]);

    expect(
      screen.getByRole("columnheader", { name: "Requester" })
    ).toBeInTheDocument();
  });
});
