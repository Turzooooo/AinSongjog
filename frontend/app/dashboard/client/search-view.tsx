"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import Link from "next/link";
import { toast } from "sonner";
import { 
  Search, MapPin, Briefcase, ShieldCheck, 
  CalendarDays, FileText, ArrowRight, User, Gavel
} from "lucide-react";
import { useAuth } from "../../context/auth-context";

interface Lawyer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  lawyerProfile: {
    chamberAddress: string;
    hourlyRate: number;
    bio: string;
    mobileNumber: string;
    barCouncilId: string;
    photoUrl: string;
    lawyerType: string;
    practiceAreas: string;
    currentWorkplace: string; 
  };
}

export default function ClientDashboardSearch() {
  const { user } = useAuth(); 
  const [query, setQuery] = useState("");
  const [lawyers, setLawyers] = useState<Lawyer[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLawyers = async (searchQuery: string = "") => {
    setLoading(true);
    try {
      const res = await api.get(`/users/lawyers/search?query=${searchQuery}`);
      setLawyers(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchLawyers(query);
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const renderSpecialties = (areas: string) => {
    if (!areas) return null;
    return areas.split(',').slice(0, 2).map((tag, i) => (
      <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] uppercase font-bold rounded-md border border-slate-200 whitespace-nowrap">
        {tag.trim()}
      </span>
    ));
  };

  return (
    <div className="space-y-8 md:space-y-10 pb-12">
      
      {/* HERO SECTION */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-3xl p-6 md:p-12 text-white overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col lg:flex-row justify-between gap-8 md:gap-10">
          <div className="max-w-xl">
            
            <h1 className="text-3xl md:text-5xl font-black mb-3 md:mb-4 tracking-tight leading-tight">
              Hello, {user?.firstName || "Client"} 👋
            </h1>
            <p className="text-blue-100 text-base md:text-lg mb-6 md:mb-8 font-medium leading-relaxed opacity-80">
              Find the perfect legal counsel by name, expertise, or location. Your path to justice starts here.
            </p>
            
            <div className="flex flex-wrap gap-3 md:gap-4">
              <Link href="/dashboard/admin" className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 px-5 py-3 rounded-2xl backdrop-blur-md transition-all font-bold text-sm md:text-base">
                <FileText size={18} className="text-blue-400" /> Admin Panel
              </Link>
        
            </div>
          </div>

          <div className="w-full lg:w-[450px] bg-white rounded-2xl p-2 md:p-3 shadow-2xl self-center border border-slate-200 mt-4 lg:mt-0">
            <div className="relative flex items-center">
              <Search className="absolute left-4 text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Name, City, or Law Specialty..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 md:py-4 rounded-xl text-slate-900 placeholder:text-slate-400 font-bold outline-none bg-transparent text-sm md:text-base"
              />
            </div>
          </div>
        </div>
      </div>

      {/* FILTER BUTTONS (Scrollable on Mobile) */}
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide px-1">
        {["All", "Civil Law", "Criminal Law", "High Court", "Property", "Divorce"].map((cat) => (
          <button 
            key={cat} 
            onClick={() => cat === "All" ? setQuery("") : setQuery(cat)} 
            className="px-5 py-2 md:px-6 md:py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest hover:border-blue-600 hover:text-blue-600 transition whitespace-nowrap shadow-sm"
          >
            {cat}
          </button>
        ))}
      </div>


              

    </div>
  );
}