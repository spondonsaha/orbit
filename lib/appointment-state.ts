export type AppointmentFieldErrors = Partial<Record<string, string[]>>;

export type AppointmentSuccess = {
  status: "success";
  summary: {
    name: string;
    project: string;
    interest: string;
    date: string;
    time: string;
  };
};

export type AppointmentError = {
  status: "error";
  message: string;
  fieldErrors?: AppointmentFieldErrors;
  retryAfterSeconds?: number;
};

export type AppointmentState = AppointmentSuccess | AppointmentError | { status: "idle" };

export const initialAppointmentState: AppointmentState = { status: "idle" };
