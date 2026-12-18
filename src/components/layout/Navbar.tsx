import { Logo } from "@/components/brand/Logo";
import { getCommandPaletteData } from "@/lib/subjects/queries";
import { NavbarShell } from "./NavbarShell";

export async function Navbar() {
  const paletteData = await getCommandPaletteData().catch(() => ({
    subjects: [],
    materials: [],
  }));

  return (
    <NavbarShell
      logo={<Logo variant="dark" size="md" href="/" />}
      subjects={paletteData.subjects}
      materials={paletteData.materials}
    />
  );
}
