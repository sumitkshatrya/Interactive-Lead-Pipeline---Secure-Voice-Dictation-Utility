import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../state/AuthContext.jsx';
import { createApi } from '../../lib/api.js';

const STEPS = [
  {
    title: 'Company & Contact',
    fields: ['companyName', 'contactPerson', 'contactEmail', 'industry']
  },
  {
    title: 'Packaging Needs',
    fields: ['packagingType', 'estimatedQuantity', 'desiredDeliveryDate']
  },
  {
    title: 'Compliance & Review',
    fields: ['complianceChecklist']
  }
];

function ProgressBar({ step, totalSteps }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2.5 flex-1 rounded-full bg-slate-100">
        <motion.div
          className="h-2.5 rounded-full bg-brand-500"
          initial={{ width: 0 }}
          animate={{ width: `${(step / totalSteps) * 100}%` }}
          transition={{ ease: 'easeInOut', duration: 0.5 }}
        />
      </div>
      <span className="text-sm font-semibold text-slate-500">
        Step <span className="text-slate-900">{step}</span> of {totalSteps}
      </span>
    </div>
  );
}

function Step({ title, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <div className="mt-6 space-y-5">{children}</div>
    </motion.div>
  );
}

function FormField({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error.message}</p>}
    </div>
  );
}

function StepNavigation({ step, setStep, canNext, canPrev, onNext, onSubmit }) {
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={() => setStep(step - 1)}
        disabled={!canPrev}
        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 shadow-soft transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Back
      </button>
      {step < STEPS.length ? (
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Continue
        </button>
      ) : (
        <button
          type="submit"
          onClick={onSubmit}
          className="rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
        >
          Submit Lead
        </button>
      )}
    </div>
  );
}

export default function LeadPipelineFormPage() {
  const { token } = useAuth();
  const api = useCallback(() => createApi(token || undefined), [token]);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { register, handleSubmit, trigger, formState: { errors, isValid } } = useForm({
    mode: 'onChange'
  });

  const handleNext = async () => {
    const fields = STEPS[step - 1].fields;
    const output = await trigger(fields);
    if (output) setStep(step + 1);
  };

  const onSubmit = handleSubmit(async (values) => {
    setError('');
    setSubmitting(true);
    try {
      await api().post('/api/leads', values);
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to submit lead. Please try again.');
    } finally {
      setSubmitting(false);
    }
  });

  const currentStepFields = STEPS[step - 1].fields;
  const currentStepHasErrors = currentStepFields.some(field => errors[field]);

  if (submitted) {
    return (
      <main className="flex min-h-full flex-1 items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Thank You!</h1>
          <p className="mt-2 text-slate-600">Your lead has been submitted successfully. Our team will review it and get back to you shortly.</p>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="flex min-h-full flex-1 items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <Link to="/dashboard" className="mb-6 block text-sm font-semibold text-brand-700 hover:text-brand-800">
          ← Back to Dashboard
        </Link>
        <ProgressBar step={step} totalSteps={STEPS.length} />
        <div className="mt-8">
          {step === 1 && (
            <Step title={STEPS[0].title}>
              <FormField id="companyName" label="Company Name" error={errors.companyName}>
                <input id="companyName" {...register('companyName', { required: 'Company name is required' })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </FormField>
              <FormField id="contactPerson" label="Contact Person" error={errors.contactPerson}>
                <input id="contactPerson" {...register('contactPerson', { required: 'A contact person is required' })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </FormField>
              <FormField id="contactEmail" label="Contact Email" error={errors.contactEmail}>
                <input id="contactEmail" type="email" {...register('contactEmail', { required: 'A valid email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email format' } })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </FormField>
              <FormField id="industry" label="Industry" error={errors.industry}>
                <input id="industry" {...register('industry', { required: 'Industry is required' })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </FormField>
            </Step>
          )}
          {step === 2 && (
            <Step title={STEPS[1].title}>
              <FormField id="packagingType" label="Packaging Type" error={errors.packagingType}>
                <select id="packagingType" {...register('packagingType', { required: 'Packaging type is required' })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100">
                  <option value="">Select a type...</option>
                  <option value="Flexible Pouches">Flexible Pouches</option>
                  <option value="Stick Packs">Stick Packs</option>
                  <option value="Sachets">Sachets</option>
                  <option value="Other">Other</option>
                </select>
              </FormField>
              <FormField id="estimatedQuantity" label="Estimated Quantity" error={errors.estimatedQuantity}>
                <input id="estimatedQuantity" type="number" {...register('estimatedQuantity', { required: 'Estimated quantity is required', valueAsNumber: true, min: { value: 1, message: 'Quantity must be at least 1' } })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </FormField>
              <FormField id="desiredDeliveryDate" label="Desired Delivery Date" error={errors.desiredDeliveryDate}>
                <input id="desiredDeliveryDate" type="date" {...register('desiredDeliveryDate')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </FormField>
            </Step>
          )}
          {step === 3 && (
            <Step title={STEPS[2].title}>
              <FormField id="complianceChecklist" label="Compliance Requirements" error={errors.complianceChecklist}>
                <div className="mt-2 space-y-2">
                  {['FDA', 'BRC', 'SQF', 'Organic'].map((item) => (
                    <label key={item} className="flex items-center rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm">
                      <input type="checkbox" {...register('complianceChecklist')} value={item} className="mr-3 h-4 w-4 rounded" />
                      {item} Certified
                    </label>
                  ))}
                </div>
              </FormField>
            </Step>
          )}
        </div>

        {error && <div role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

        <StepNavigation
          step={step}
          setStep={setStep}
          canPrev={step > 1}
          canNext={!currentStepHasErrors}
          onNext={handleNext}
          onSubmit={onSubmit}
        />
      </form>
    </main>
  );
}