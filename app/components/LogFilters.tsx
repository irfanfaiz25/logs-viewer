"use client";

import { Search, Filter, Code, Calendar, X } from "lucide-react";
import { useState } from "react";

interface LogFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedLevel: string;
  onLevelChange: (value: string) => void;
  selectedMethod: string;
  onMethodChange: (value: string) => void;
  availableMethods: string[];
  statusCodeFilter: string;
  onStatusCodeFilterChange: (value: string) => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  onClearFilters: () => void;
}

export default function LogFilters({
  searchTerm,
  onSearchChange,
  selectedLevel,
  onLevelChange,
  selectedMethod,
  onMethodChange,
  availableMethods,
  statusCodeFilter,
  onStatusCodeFilterChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  onClearFilters,
}: LogFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters =
    searchTerm ||
    selectedLevel !== "all" ||
    selectedMethod !== "all" ||
    statusCodeFilter !== "all" ||
    dateFrom ||
    dateTo;

  return (
    <div className="glass rounded-xl p-6 mb-6 shadow-lg">
      {/* Basic Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {/* Search */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Search
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search logs..."
              className="w-full pl-10 pr-4 py-3 glass rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-600"
            />
          </div>
        </div>

        {/* Level Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Level
          </label>
          <div className="relative">
            <select
              value={selectedLevel}
              onChange={(e) => onLevelChange(e.target.value)}
              className="w-full px-4 py-3 glass rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-600 appearance-none cursor-pointer"
            >
              <option value="all">All Levels</option>
              <option value="info">Info</option>
              <option value="warn">Warning</option>
              <option value="error">Error</option>
              <option value="debug">Debug</option>
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <Filter className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Method Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Method
          </label>
          <div className="relative">
            <select
              value={selectedMethod}
              onChange={(e) => onMethodChange(e.target.value)}
              className="w-full px-4 py-3 glass rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-600 appearance-none cursor-pointer"
            >
              <option value="all">All Methods</option>
              {availableMethods.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <Code className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filters Toggle */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-2 text-sm text-yellow-500 hover:text-yellow-400 mb-4 transition-colors"
      >
        <Filter className="w-4 h-4" />
        {showAdvanced ? "Hide" : "Show"} Advanced Filters
      </button>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-700/50">
          {/* Status Code Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Status Code
            </label>
            <select
              value={statusCodeFilter}
              onChange={(e) => onStatusCodeFilterChange(e.target.value)}
              className="w-full px-4 py-3 glass rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-600 appearance-none cursor-pointer"
            >
              <option value="all">All Status Codes</option>
              <option value="2xx">2xx - Success</option>
              <option value="3xx">3xx - Redirect</option>
              <option value="4xx">4xx - Client Error</option>
              <option value="5xx">5xx - Server Error</option>
            </select>
          </div>

          {/* Date From */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              From Date
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="datetime-local"
                value={dateFrom}
                onChange={(e) => onDateFromChange(e.target.value)}
                className="w-full pl-10 pr-4 py-3 glass rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-600"
              />
            </div>
          </div>

          {/* Date To */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              To Date
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type="datetime-local"
                value={dateTo}
                onChange={(e) => onDateToChange(e.target.value)}
                className="w-full pl-10 pr-4 py-3 glass rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-yellow-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Clear Filters */}
      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="mt-4 flex items-center gap-2 px-4 py-2 glass rounded-lg text-gray-300 hover:text-gray-100 hover:bg-gray-800/50 transition-all"
        >
          <X className="w-4 h-4" />
          Clear All Filters
        </button>
      )}
    </div>
  );
}
