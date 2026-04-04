import { useState, useEffect } from 'react';
import SearchableSelect from './SearchableSelect';
import { COUNTRIES } from '../../data/countries';
import { NIGERIA_LGAS, NIGERIA_STATES } from '../../data/nigeria-lgas';

// Build country options once
const COUNTRY_OPTIONS = (COUNTRIES || []).map((c) => ({
  value: c.name,
  label: c.name,
  prefix: c.flag,
}));

const STATE_OPTIONS = (NIGERIA_STATES || []).map((s) => ({
  value: s,
  label: s,
}));

/**
 * CountryStateLGASelector — cascading country → state → LGA selector.
 *
 * Props:
 *   value        { country: string, state: string, lga: string }
 *   onChange     (value: { country, state, lga }) => void
 *   namePrefix   string  — prefix for hidden input names.
 *                          e.g. "" → names: "country","state","lga"
 *                               "guardian" → "guardianCountry","guardianState","guardianLga"
 *   required     boolean — marks the country field as required
 *   defaultValue { country, state, lga } — for uncontrolled / edit-mode pre-population
 */
const CountryStateLGASelector = ({
  value,
  onChange,
  namePrefix = '',
  required = false,
  defaultValue,
}) => {
  const buildName = (field) =>
    namePrefix ? `${namePrefix}${field.charAt(0).toUpperCase()}${field.slice(1)}` : field;

  // Support both controlled (value prop) and uncontrolled (defaultValue) usage
  const isControlled = value !== undefined;

  const [internal, setInternal] = useState({
    country: defaultValue?.country || '',
    state: defaultValue?.state || '',
    lga: defaultValue?.lga || '',
  });

  // Sync internal state when defaultValue changes (edit-mode pre-population)
  useEffect(() => {
    if (!isControlled && defaultValue) {
      setInternal({
        country: defaultValue.country || '',
        state: defaultValue.state || '',
        lga: defaultValue.lga || '',
      });
    }
  }, [defaultValue?.country, defaultValue?.state, defaultValue?.lga, isControlled]);

  const current = isControlled ? value : internal;

  const update = (next) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  const handleCountryChange = (country) => {
    update({ country, state: '', lga: '' });
  };

  const handleStateChange = (state) => {
    update({ ...current, state, lga: '' });
  };

  const handleLgaChange = (lga) => {
    update({ ...current, lga });
  };

  const isNigeria = current.country === 'Nigeria';
  const lgaOptions = isNigeria && current.state && NIGERIA_LGAS
    ? (NIGERIA_LGAS[current.state] || []).map((l) => ({ value: l, label: l }))
    : [];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {/* Country */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Country{required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        <SearchableSelect
          options={COUNTRY_OPTIONS}
          value={current.country}
          onChange={handleCountryChange}
          placeholder="Select country"
          name={buildName('country')}
          required={required}
        />
      </div>

      {/* State */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          State
        </label>
        <SearchableSelect
          options={STATE_OPTIONS}
          value={current.state}
          onChange={handleStateChange}
          placeholder={isNigeria ? 'Select state' : 'Select country first'}
          disabled={!isNigeria}
          name={buildName('state')}
        />
      </div>

      {/* LGA */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Local Government Area
        </label>
        <SearchableSelect
          options={lgaOptions}
          value={current.lga}
          onChange={handleLgaChange}
          placeholder={current.state ? 'Select LGA' : 'Select state first'}
          disabled={!isNigeria || !current.state}
          name={buildName('lga')}
        />
      </div>
    </div>
  );
};

export default CountryStateLGASelector;
