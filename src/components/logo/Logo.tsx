import logo from "@/assets/logo.svg";

export default function Logo() {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fbfdff]">
      <img src={logo} alt="شعار كنز تولز" className="h-10 w-10" />
    </div>
  );
}
