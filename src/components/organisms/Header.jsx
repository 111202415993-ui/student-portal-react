
function Header({ title = "Dashboard", email = "Administrator" }) {
  return (
    <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
      <h1 className="text-xl font-bold text-slate-800">
        {title}
      </h1>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">
            {email}
          </p>
          <p className="text-xs text-slate-500">
            Administrator
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
          AD
        </div>
      </div>
    </header>
  );
}

export default Header;
