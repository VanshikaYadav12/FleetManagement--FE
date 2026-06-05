import { Link } from "react-router-dom";
import { ShieldCheck, UserRound } from "lucide-react";

const roles = [
    {
        title: "Client",
        description: "Track vehicles, bookings, and service history.",
        to: "/client/login",
        Icon: UserRound,
        accent: "from-blue-500 to-cyan-500",
    },
    {
        title: "Aggregator",
        description: "Oversee clients, dashboards, and platform activity.",
        to: "/admin/login",
        Icon: ShieldCheck,
        accent: "from-[#4f00ff] to-indigo-500",
    },
];

const Homepage = () => {
    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(79,0,255,0.12),transparent_30%),linear-gradient(180deg,#f8faff_0%,#eef2ff_100%)] px-6 py-12">
            <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-6xl flex-col items-center justify-center">
                <div className="mb-12 max-w-3xl text-center">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.35em] text-[#4f00ff]">
                        Vehicle Servicing Dashboard
                    </p>
                    <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
                        Choose your portal and continue to login
                    </h1>
                    <p className="mt-4 text-lg text-gray-600">
                        Access the right workspace for clients, workshop teams, or administrators.
                    </p>
                </div>

                <div className="flex flex-row justify-center items-center gap-4">
                    {roles.map(({ title, description, to, Icon, accent }) => (
                        <Link
                            key={title}
                            to={to}
                            className="group rounded-3xl border border-white/60 bg-white/80 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur transition duration-200 hover:-translate-y-1 hover:shadow-[0_24px_70px_rgba(79,0,255,0.16)]"
                        >
                            <div className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br ${accent} text-white shadow-lg`}>
                                <Icon className="h-10 w-10" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                            <p className="mt-3 text-base leading-7 text-gray-600">{description}</p>

                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Homepage;