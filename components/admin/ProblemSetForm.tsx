import { saveProblemSet } from '@/app/admin/(panel)/actions';
import { Text, TextArea, Select, Check, FormCard } from '@/components/admin/fields';
import { DateTimeField } from '@/components/admin/DateTimeField';
import { SubmitButton } from '@/components/admin/SubmitButton';
import type { ProblemSet } from '@/lib/types';

export function ProblemSetForm({ s }: { s?: ProblemSet }) {
  return (
    <form action={saveProblemSet} className="space-y-6">
      {s && <input type="hidden" name="id" value={s.id} />}
      <FormCard title="Problem set card">
        <Text name="title" label="Title" required defaultValue={s?.title} maxLength={200} />
        <TextArea name="description" label="Description" defaultValue={s?.description} rows={3} />
        <div className="grid gap-5 md:grid-cols-2">
          <DateTimeField name="deadline" label="Deadline" required defaultValue={s?.deadline} />
          <Select name="difficulty" label="Difficulty" defaultValue={s?.difficulty ?? 'beginner'}
            options={[{ value: 'beginner', label: 'Beginner' }, { value: 'medium', label: 'Medium' }, { value: 'advanced', label: 'Advanced' }]} />
          <Text name="maker" label="Problem set maker (staff)" defaultValue={s?.maker} />
          <Text name="points" label="Points for completing all problems" type="number" defaultValue={s?.points ?? 0} />
        </div>
        <Check name="published" label="Visible to students" defaultChecked={s?.published ?? true} />
      </FormCard>
      <SubmitButton>{s ? 'Save changes' : 'Create problem set'}</SubmitButton>
    </form>
  );
}
