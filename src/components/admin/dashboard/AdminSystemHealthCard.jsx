import {
  Server,
  Database,
  Cpu,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const AdminSystemHealthCard = () => {
  const systemServices = [
    {
      id: 'ai-engine',
      name: 'AI Matching Engine',
      type: 'TF-IDF & Weighted Cosine Vectorizer',
      icon: Cpu,
    },
    {
      id: 'mongodb',
      name: 'MongoDB Enterprise Cluster',
      type: 'Primary Data Store & Replica Set',
      icon: Database,
    },
    {
      id: 'api-gateway',
      name: 'Node.js Express API Gateway',
      type: 'JWT Auth & Microservices Router',
      icon: Server,
    },
    {
      id: 'smtp-mailer',
      name: 'Notification & Mailer Queue',
      type: 'Transactional Alerts & OTP Dispatcher',
      icon: Mail,
    },
    {
      id: 'security-waf',
      name: 'Sentinel WAF & Rate Limiter',
      type: 'IP Shield & Automated Abuse Prevention',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="bg-white p-5 sm:p-6 2xl:p-8 3xl:p-10 rounded-2xl 2xl:rounded-3xl border border-slate-200/90 shadow-2xs space-y-5 2xl:space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 2xl:pb-6">
        <div>
          <div className="flex items-center gap-2 2xl:gap-3">
            <h3 className="font-bold text-base 2xl:text-xl 3xl:text-2xl text-slate-900 tracking-tight flex items-center gap-2">
              <Zap className="w-4 h-4 2xl:w-5 2xl:h-5 text-emerald-600" />
              <span>Core Infrastructure Telemetry</span>
            </h3>
          </div>
          <p className="text-xs 2xl:text-sm 3xl:text-base text-slate-500 mt-0.5 2xl:mt-1">
            Live service checks are not configured
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 2xl:gap-5 3xl:gap-6">
        {systemServices.map((svc) => {
          const Icon = svc.icon;
          return (
            <div
              key={svc.id}
              className="p-3.5 2xl:p-5 rounded-xl 2xl:rounded-2xl bg-slate-50/80 hover:bg-slate-50 border border-slate-200/70 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 2xl:gap-3.5">
                  <div className="w-8 h-8 2xl:w-11 2xl:h-11 rounded-lg 2xl:rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 shrink-0">
                    <Icon className="w-4 h-4 2xl:w-6 2xl:h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-xs 2xl:text-sm 3xl:text-base font-bold text-slate-900 leading-tight">
                      {svc.name}
                    </h4>
                    <p className="text-[11px] 2xl:text-xs 3xl:text-sm text-slate-500 font-medium">
                      {svc.type}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] 2xl:text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                  Not connected
                </span>
              </div>

              <div className="pt-3 2xl:pt-4 mt-3 2xl:mt-4 border-t border-slate-200/60 text-[11px] 2xl:text-xs text-slate-500">
                Live status unavailable
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminSystemHealthCard;
