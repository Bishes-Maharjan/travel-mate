import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { formatDate, formatNPR } from '../utils/constants.js';
import { StatusBadge } from './UiStates.jsx';

export default function PackageCard({ pkg }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col">
      <div className="relative h-48 bg-slate-200">
        <img
          src={pkg.destination?.imageUrl}
          alt={pkg.destination?.name || pkg.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <StatusBadge status={pkg.travelStyle} />
        </div>
        <div className="absolute bottom-3 left-3 bg-slate-900/75 text-white text-xs font-medium px-2.5 py-1 rounded-full inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {pkg.destination?.name}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-semibold text-lg text-slate-900 line-clamp-1">{pkg.title}</h3>
        <p className="text-sm text-slate-600 mt-1.5 line-clamp-2 flex-1">{pkg.description}</p>

        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400" />
              {pkg.durationDays} {pkg.durationDays === 1 ? 'day' : 'days'}
            </span>
            <span className="font-bold text-emerald-700 text-base">
              {formatNPR(pkg.pricePerPerson)}
            </span>
          </div>

          {pkg.nextDeparture && (
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Next: {formatDate(pkg.nextDeparture.startDate)}
              </span>
              <span
                className={
                  pkg.nextDeparture.seatsLeft <= 2
                    ? 'text-amber-600 font-semibold'
                    : 'text-slate-600'
                }
              >
                {pkg.nextDeparture.seatsLeft} seats left
              </span>
            </div>
          )}
        </div>

        <Link
          to={`/packages/${pkg.id}`}
          className="mt-4 block text-center w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          View Package
        </Link>
      </div>
    </div>
  );
}
