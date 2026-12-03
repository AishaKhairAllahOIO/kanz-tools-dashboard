import logo from "@/assets/logo.svg";

export default function Logo() {
  return (
    <div className="padding-10 bg-[#fbfdff] rounded-xl h-11 w-11 flex items-center justify-center">
      <img src={logo} alt="Logo" className="h-10 w-10" />
    </div>
  );
}
