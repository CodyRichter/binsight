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
      <PageStatesSpecimen />
    </DesignFrame>
  );
}
