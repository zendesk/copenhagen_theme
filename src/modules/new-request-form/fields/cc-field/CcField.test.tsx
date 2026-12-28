import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { CcField } from "./CcField";
import type { TicketFieldObject } from "../../../ticket-fields/data-types/TicketFieldObject";
import { render } from "../../../test/render";

jest.mock(
  "@zendeskgarden/svg-icons/src/12/alert-warning-stroke.svg",
  () => () => "invalid-email-icon"
);

const baseField: TicketFieldObject = {
  id: 1,
  name: "request[collaborators][]",
  value: "",
  error: null,
  label: "CC",
  required: false,
  description: "",
  type: "cc_email",
  options: [],
};

function renderCcField(value: string) {
  return render(<CcField field={{ ...baseField, value }} />);
}

describe("CcField", () => {
  describe("email validation", () => {
    it.each([
      "björn@example.com",
      "用户@例子.广告",
      "user@bücher.example",
      "user@żółć.com",
      "𠮷田@example.com",
      "user@xn--bcher-kva.example",
    ])("does not mark the internationalized address %s as invalid", (email) => {
      renderCcField(email);

      expect(screen.getByText(email)).toBeInTheDocument();
      expect(screen.queryByText("invalid-email-icon")).not.toBeInTheDocument();
    });

    it.each(["us`er@example.com", "user@localhost", "😀@example.com"])(
      "marks %s as invalid",
      async (email) => {
        renderCcField(email);

        expect(screen.getByText("invalid-email-icon")).toBeInTheDocument();

        await userEvent.hover(screen.getByText(email));

        expect(
          await screen.findByText("Invalid email address")
        ).toBeInTheDocument();
      }
    );

    it("still submits an address marked as invalid", () => {
      const { container } = renderCcField("user@localhost");

      expect(screen.getByText("invalid-email-icon")).toBeInTheDocument();
      expect(
        container.querySelector(
          'input[type="hidden"][name="request[collaborators][]"]'
        )
      ).toHaveValue("user@localhost");
    });
  });
});
