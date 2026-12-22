import {
  ControlsSpecimen,
  DesignFrame,
  FieldsSpecimen,
  HeaderSpecimen,
  OverlaysSpecimen,
  PageStatesSpecimen,
  RowsSpecimen,
  TilesSpecimen,
  TokensSpecimen,
  SettingsSpecimen,
  ValuesSpecimen,
} from "@/features/design";

export function DesignPage() {
  return (
    <DesignFrame>
      <TokensSpecimen />
      <ControlsSpecimen />
      <FieldsSpecimen />
      <OverlaysSpecimen />
      <TilesSpecimen />
      <RowsSpecimen />
      <HeaderSpecimen />
      <ValuesSpecimen />
      <SettingsSpecimen />
      <PageStatesSpecimen />
    </DesignFrame>
  );
}
