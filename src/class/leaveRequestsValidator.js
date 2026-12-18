class LeaveRequestValidator {
  validateDays(days) {
    if (days === undefined || days === null) {
      return {
        message: "fill days",
        status: false,
      };
    }
    if (!Number.isFinite(days)) {
      return {
        message: "Please Fill number",
        status: false,
      };
    }
    if (days <= 0) {
      return {
        message: "check days",
        status: false,
      };
    }
    return {
      status: true,
      message: "Valid days",
    };
  }

  validateMedCert(leaveType, day, cert) {
    if (leaveType === "sick") {
      if (day > 3) {
        if (cert) {
          return {
            message: "Have MedicalCertificate",
            status: true,
          };
        } else {
          return {
            message: "Please attach Medical Certificate",
            status: false,
          };
        }
      } else {
        return {
          message: "Medical Certificate not required",
          status: true,
        };
      }
    } else {
      return {
        status: true,
        message: "Success",
      };
    }
  }

  validateVacationAdvance(leaveType, startDate, requestDate) {
    const requestdate = new Date(requestDate);
    const startdate = new Date(startDate);

    if (isNaN(requestdate.getTime())) {
      return {
        message: "Invalid request date",
        status: false,
      };
    }

    if (isNaN(startdate.getTime())) {
      return {
        message: "Invalid start date",
        status: false,
      };
    }
    const year = requestdate.getFullYear();
    const month = requestdate.getMonth();
    const day = requestdate.getDate();
    const dateOnly = new Date(year, month, day);

    const startDateYear = startdate.getFullYear();
    const startDateMonth = startdate.getMonth();
    const startDateDay = startdate.getDate();

    const startDateOnly = new Date(startDateYear, startDateMonth, startDateDay);

    if (leaveType === "vacation") {
      const day = startDateOnly - dateOnly;
      const diffDays = day / (1000 * 60 * 60 * 24);

      if (diffDays < 3) {
        return {
          message: "Please give 3 days' notice for leave.",
          status: false,
        };
      }
      return {
        message: "Success",
        status: true,
      };
    } else {
      return {
        status: true,
        message: " Success",
      };
    }
  }
}

module.exports = { LeaveRequestValidator };
