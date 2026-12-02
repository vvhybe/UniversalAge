import { APP } from "./app";
import { Frame } from "./frame/Frame";
import { UniversalAge } from "./UniversalAge";

export function App() {
  return (
    <Frame app={APP}>
      <UniversalAge />
    </Frame>
  );
}
