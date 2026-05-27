import { Action, ActionPanel, Form } from "@raycast/api";
import { FormValidation, useForm } from "@raycast/utils";
import { typeInFocusedWindow } from "./type-in-focused-window";

type FormValues = {
  text: string;
};

type Props = {
  secret?: boolean;
};

export function TypeInputForm({ secret = false }: Props) {
  const { handleSubmit, itemProps } = useForm<FormValues>({
    async onSubmit(values) {
      await typeInFocusedWindow(values.text);
    },
    validation: {
      text: FormValidation.Required,
    },
  });

  return (
    <Form
      navigationTitle={secret ? "Type Secret Text" : "Type Text"}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Type in Focused Window" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      {secret ? (
        <Form.PasswordField
          title="Secret Text"
          placeholder="Enter secret text to type..."
          autoFocus
          {...itemProps.text}
        />
      ) : (
        <Form.TextArea title="Text" placeholder="Enter text to type..." autoFocus {...itemProps.text} />
      )}
    </Form>
  );
}
