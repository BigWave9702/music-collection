'use client';
import React, { useState } from 'react';
import styles from './component-gallery.module.css';
import {
  Button as UiButton,
  Card as UiCard,
  Checkbox,
  FormField,
  Radio,
  Select as UiSelect,
  Switch,
} from '../ui';

type FieldProps = {
  label: string;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  defaultValue?: string;
  error?: string;
};
function Field({ label, type = 'text', error, ...props }: FieldProps) {
  const id = React.useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        autoComplete={type === 'password' ? 'new-password' : 'off'}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={`${id}-error`} className={styles.fieldError}>
          {error}
        </span>
      )}
    </div>
  );
}
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={styles.panel}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
function Button({
  children,
  secondary = false,
  disabled = false,
}: {
  children: React.ReactNode;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={`${styles.demoButton} ${secondary ? styles.outline : styles.solid} ${styles.primary}`}
    >
      {children}
    </button>
  );
}
function Check({
  children,
  type = 'checkbox',
  name,
  disabled = false,
}: {
  children: React.ReactNode;
  type?: 'radio' | 'checkbox';
  name?: string;
  disabled?: boolean;
}) {
  return (
    <label className={styles.choice}>
      <input type={type} name={name} disabled={disabled} />
      <span>{children}</span>
    </label>
  );
}
function Select({ label, children }: { label: string; children: React.ReactNode }) {
  const id = React.useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} defaultValue="">
        <option value="" disabled>
          Select an option
        </option>
        {children}
      </select>
    </div>
  );
}
const countries = (
  <>
    <option>United States</option>
    <option>Germany</option>
    <option>Spain</option>
    <option>Vietnam</option>
  </>
);
function DemoForm({ children }: { children: React.ReactNode }) {
  return (
    <form className={styles.stack} onSubmit={(event) => event.preventDefault()}>
      {children}
    </form>
  );
}
export function FormLayouts() {
  return (
    <div className={styles.examplesGrid}>
      <Card title="Ordinary Form">
        <DemoForm>
          <Field label="Email" type="email" placeholder="name@materialm.com" />
          <p className={styles.help}>We’ll never share your details.</p>
          <Field label="Password" type="password" placeholder="Password" />
          <Check>Remember me!</Check>
          <div>
            <Button>Submit</Button>
          </div>
        </DemoForm>
      </Card>
      <Card title="Input Variants">
        <div className={styles.stack}>
          {['Gray', 'Info', 'Success', 'Failure', 'Warning'].map((label) => (
            <Field key={label} label={label} placeholder={`Input ${label}`} />
          ))}
        </div>
      </Card>
      <Card title="Default Form">
        <DemoForm>
          <Field label="Default Text" placeholder="Marcal" />
          <Field label="Email" type="email" placeholder="name@materialm.com" />
          <Field label="Password" type="password" />
          <label className={styles.field}>
            Your message
            <textarea placeholder="Your message" />
          </label>
          <Check>I want to get promotional offers</Check>
          <Select label="Country">{countries}</Select>
          <div>
            <Button>Submit</Button>
          </div>
        </DemoForm>
      </Card>
      <Card title="Basic Header Form">
        <DemoForm>
          <h3>Person Info</h3>
          <div className={styles.formGrid}>
            <Field label="First Name" />
            <Field label="Last Name" />
            <Select label="Select Gender">
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </Select>
            <Field label="Date of Birth" type="date" />
          </div>
          <span>Membership</span>
          <div className={styles.row}>
            <Check type="radio" name="membership">
              Free
            </Check>
            <Check type="radio" name="membership">
              Paid
            </Check>
          </div>
          <h3>Address</h3>
          <Field label="Street" />
          <div className={styles.formGrid}>
            <Field label="City" />
            <Field label="State" />
            <Field label="Post Code" />
            <Select label="Country">{countries}</Select>
          </div>
          <div className={styles.row}>
            <Button>Submit</Button>
            <button
              type="reset"
              className={`${styles.demoButton} ${styles.outline} ${styles.primary}`}
            >
              Cancel
            </button>
          </div>
        </DemoForm>
      </Card>
      <Card title="Readonly Form">
        <DemoForm>
          <Field label="Name" readOnly defaultValue="Jane Doe" />
          <Field label="Email" type="email" readOnly defaultValue="jane@example.com" />
          <Field label="Password" type="password" readOnly defaultValue="examplepassword" />
          <div>
            <Button>Submit</Button>
          </div>
        </DemoForm>
      </Card>
      <Card title="Disabled Form">
        <DemoForm>
          <Field label="Name" disabled />
          <Field label="Email" type="email" disabled />
          <Field label="Password" type="password" disabled />
          <div>
            <Button disabled>Submit</Button>
          </div>
        </DemoForm>
      </Card>
    </div>
  );
}
export function FormCustom() {
  return (
    <UiCard title="Ordinary Form">
      <DemoForm>
        <div className={styles.formGrid}>
          <FormField label="Name" placeholder="Enter text" />
          <FormField label="Company Name" placeholder="Enter text" />
          <FormField label="Industry Type" placeholder="Disabled filled" disabled />
          <label className={styles.field}>
            Select Dropdown
            <UiSelect defaultValue="">
              <option value="" disabled>
                Select an option
              </option>
              {countries}
            </UiSelect>
          </label>
          <FormField label="Date" type="date" />
        </div>
        <h3>Options</h3>
        <div className={styles.row}>
          <Radio label="Male" name="gender" />
          <Radio label="Female" name="gender" />
          <Radio label="Disabled" name="gender" disabled />
        </div>
        <h3>Industry Type</h3>
        <div className={styles.row}>
          <Checkbox label="Enter text" />
          <Checkbox label="Enter text" />
          <Checkbox label="Disabled" disabled />
        </div>
        <h3>Switch</h3>
        <div className={styles.row}>
          <Switch label="Option one" />
          <Switch label="Option two" />
        </div>
        <label className={styles.field}>
          Slider
          <input type="range" defaultValue={45} />
        </label>
        <div className={styles.formGrid}>
          <label className={styles.field}>
            Category
            <UiSelect defaultValue="">
              <option value="" disabled>
                Select an option
              </option>
              {countries}
            </UiSelect>
          </label>
          <label className={styles.field}>
            Status
            <UiSelect defaultValue="">
              <option value="" disabled>
                Select an option
              </option>
              <option>Active</option>
              <option>Inactive</option>
            </UiSelect>
          </label>
        </div>
        <div className={styles.row}>
          <UiButton type="submit">Add New</UiButton>
          <UiButton type="reset" variant="outline">
            Reset
          </UiButton>
        </div>
      </DemoForm>
    </UiCard>
  );
}
function OnLeaveExample() {
  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({ email: false, password: false });
  const emailError =
    touched.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
      ? 'Enter a valid email address.'
      : '';
  const passwordError =
    touched.password && values.password.length < 8 ? 'Password must be at least 8 characters.' : '';
  return (
    <div className={styles.stack}>
      <p className={styles.help}>Field errors appear after leaving a field.</p>
      <div className={styles.field}>
        <label htmlFor="leave-email">Email Address</label>
        <input
          id="leave-email"
          type="email"
          autoComplete="off"
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
          onBlur={() => setTouched({ ...touched, email: true })}
          aria-invalid={!!emailError}
          aria-describedby={emailError ? 'leave-email-error' : undefined}
        />
        {emailError && (
          <span id="leave-email-error" className={styles.fieldError}>
            {emailError}
          </span>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="leave-password">Password</label>
        <input
          id="leave-password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
          onBlur={() => setTouched({ ...touched, password: true })}
          aria-invalid={!!passwordError}
          aria-describedby={passwordError ? 'leave-password-error' : undefined}
        />
        {passwordError && (
          <span id="leave-password-error" className={styles.fieldError}>
            {passwordError}
          </span>
        )}
      </div>
    </div>
  );
}
export function FormValidation() {
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const errors = {
    name: values.name.trim() ? '' : 'Name is required.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
      ? ''
      : 'Enter a valid email address.',
    password: values.password.length >= 8 ? '' : 'Password must be at least 8 characters.',
    confirm: values.confirm && values.confirm === values.password ? '' : 'Passwords must match.',
  };
  function input(label: string, key: keyof typeof values, type = 'text', section = 'signup') {
    const id = `validation-${section}-${key}`;
    const error = (touched[key] || submitted) && errors[key];
    return (
      <div className={styles.field}>
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          type={type}
          value={values[key]}
          onChange={(e) => setValues({ ...values, [key]: e.target.value })}
          onBlur={() => setTouched({ ...touched, [key]: true })}
          autoComplete={type === 'password' ? 'new-password' : 'off'}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {error && (
          <span className={styles.fieldError} id={`${id}-error`}>
            {error}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className={styles.examplesGrid}>
      <Card title="Form Validation">
        <form
          className={styles.stack}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
        >
          {input('Name', 'name')}
          {input('Email', 'email', 'email')}
          {input('Password', 'password', 'password')}
          {input('Confirm Password', 'confirm', 'password')}
          <Check>Remember this device</Check>
          <div>
            <Button>Sign Up</Button>
          </div>
          {submitted && Object.values(errors).every((error) => !error) && (
            <p className={styles.help} role="status">
              Demo form is valid.
            </p>
          )}
        </form>
      </Card>
      <Card title="On Leave">
        <OnLeaveExample />
      </Card>
      <Card title="Select">
        <DemoForm>
          <Select label="Age">
            <option>18–24</option>
            <option>25–34</option>
            <option>35+</option>
          </Select>
          <div>
            <Button>Submit</Button>
          </div>
        </DemoForm>
      </Card>
      <Card title="Radio">
        <DemoForm>
          <div className={styles.row}>
            <Check type="radio" name="color">
              Primary
            </Check>
            <Check type="radio" name="color">
              Error
            </Check>
            <Check type="radio" name="color">
              Secondary
            </Check>
          </div>
          <div>
            <Button>Submit</Button>
          </div>
        </DemoForm>
      </Card>
      <Card title="Checkboxes">
        <DemoForm>
          <div className={styles.row}>
            <Check>Primary</Check>
            <Check>Secondary</Check>
            <Check>Success</Check>
          </div>
          <div>
            <Button>Submit</Button>
          </div>
        </DemoForm>
      </Card>
    </div>
  );
}
