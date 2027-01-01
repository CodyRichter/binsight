import { Combobox, TextInput, type TextInputProps } from "@mantine/core";

/** The search field of a `NamePicker`; the names it finds are the rows under it. */
export function PickerField(props: TextInputProps) {
  return (
    // The names are part of the panel, so Escape closes the panel rather than stopping here.
    <Combobox.EventsTarget withExpandedAttribute data-mantine-stop-propagation="false">
      <TextInput {...props} />
    </Combobox.EventsTarget>
  );
}
