interface IHeadlessBrowserIdentifierProps {
  renderSign: boolean;
  width: number;
  height: number;
}

export function HeadlessBrowserIdentifier({
  renderSign,
  width,
  height,
}: IHeadlessBrowserIdentifierProps) {
  return (
    <>
      {renderSign && <input id="headlessBrowserRenderSign" type="hidden" />}
      <input id="width" type="hidden" value={width} />
      <input id="height" type="hidden" value={height} />
    </>
  );
}
