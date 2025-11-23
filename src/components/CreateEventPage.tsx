import { CreateEventForm } from './CreateEventForm';

export const CreateEventPage = () => {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-color)' }}>
      <div className="pt-4 pb-8 px-2 sm:px-4 md:px-6">
        <div className="max-w-4xl mx-auto">
          <CreateEventForm />
        </div>
      </div>
    </div>
  );
};