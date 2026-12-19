import UtilityBar from "./site/UtilityBar";
import Masthead from "./site/Masthead";
import PrimaryNav from "./site/PrimaryNav";
import NewsTicker from "./NewsTicker";

function SiteHeader() {
  return (
    <>
      <header className="relative z-30 w-full">
        <UtilityBar />
      </header>

      <Masthead />

      <PrimaryNav />

      <NewsTicker />
    </>
  );
}

export default SiteHeader;
