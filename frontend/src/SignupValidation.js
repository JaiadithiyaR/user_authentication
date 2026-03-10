function Validation(values) {
  let error = {};
  const email_pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const password_pattern = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[a-zA-Z0-9]{6,16}$/;

  // Name validation
  if (values.name === "" || values.name.trim() === "") {
    error.name = "Name should not be empty";
  } else {
    error.name = "";
  }

  // Email validation
  if (values.email === "" || values.email.trim() === "") {
    error.email = "Email should not be empty";
  } else if (!email_pattern.test(values.email)) {
    error.email = "Please enter a valid email address";
  } else {
    error.email = "";
  }

  // Password validation
  if (values.password === "" || values.password.trim() === "") {
    error.password = "Password should not be empty";
  } else if (!password_pattern.test(values.password)) {
    error.password = "Password must be 6-16 characters with at least one uppercase, lowercase, and number";
  } else {
    error.password = "";
  }

  return error;
}

export default Validation;