import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { useState, useEffect, useCallback } from 'react'
import './App.css'

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  )

  const [activePage, setActivePage] = useState('Dashboard')
  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [statsError, setStatsError] = useState('')

  // Patient Clinical History Modal (for Doctors & Admin)
  const [selectedHistoryPatient, setSelectedHistoryPatient] = useState(null)

  // Search & Filter states across modules
  const [appointmentSearch, setAppointmentSearch] = useState('')
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('ALL')
  const [billSearch, setBillSearch] = useState('')
  const [billStatusFilter, setBillStatusFilter] = useState('ALL')
  const [labSearch, setLabSearch] = useState('')
  const [labStatusFilter, setLabStatusFilter] = useState('ALL')

  // Add Staff form states
  const [showStaffForm, setShowStaffForm] = useState(false)
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'RECEPTIONIST',
    specialization: '',
    qualification: '',
    experience: '',
    consultationFee: ''
  })
  const [staffFormMessage, setStaffFormMessage] = useState('')
  const [staffFormLoading, setStaffFormLoading] = useState(false)

  // Add Patient form states
  const [showPatientForm, setShowPatientForm] = useState(false)
  const [patientForm, setPatientForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    cnic: '',
    gender: '',
    dateOfBirth: '',
    address: '',
    bloodGroup: ''
  })
  const [patientFormMessage, setPatientFormMessage] = useState('')
  const [patientFormLoading, setPatientFormLoading] = useState(false)

  // Edit Patient states
  const [showEditPatientForm, setShowEditPatientForm] = useState(false)
  const [editPatientId, setEditPatientId] = useState(null)
  const [editPatientForm, setEditPatientForm] = useState({
    name: '',
    email: '',
    phone: '',
    cnic: '',
    gender: '',
    dateOfBirth: '',
    address: '',
    bloodGroup: ''
  })
  const [editPatientMessage, setEditPatientMessage] = useState('')
  const [editPatientLoading, setEditPatientLoading] = useState(false)

  // Appointments page states
  const [appointments, setAppointments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const [appointmentsError, setAppointmentsError] = useState('')

  // Walk-in Appointment booking (Admin / Receptionist)
  const [walkInForm, setWalkInForm] = useState({
    patientId: '',
    doctorId: '',
    date: '',
    reason: ''
  })
  const [walkInLoading, setWalkInLoading] = useState(false)
  const [walkInMessage, setWalkInMessage] = useState('')

  // Medical Records states
  const [medicalRecords, setMedicalRecords] = useState([])
  const [medicalRecordsLoading, setMedicalRecordsLoading] = useState(false)
  const [medicalRecordsError, setMedicalRecordsError] = useState('')

  // Medical Record form states
  const [medicalRecordForm, setMedicalRecordForm] = useState({
    patientId: '',
    appointmentId: '',
    symptoms: '',
    diagnosis: '',
    notes: '',
    treatment: ''
  })
  const [medicalRecordFormMessage, setMedicalRecordFormMessage] = useState('')
  const [medicalRecordFormLoading, setMedicalRecordFormLoading] = useState(false)

  // Prescription states
  const [prescriptions, setPrescriptions] = useState([])
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(false)
  const [prescriptionsError, setPrescriptionsError] = useState('')

  // Multi-medicine Prescription form states
  const [prescriptionPatientId, setPrescriptionPatientId] = useState('')
  const [prescriptionInstructions, setPrescriptionInstructions] = useState('')
  const [medicinesList, setMedicinesList] = useState([
    { medicineName: '', dosage: '', frequency: '', duration: '' }
  ])
  const [prescriptionFormMessage, setPrescriptionFormMessage] = useState('')
  const [prescriptionFormLoading, setPrescriptionFormLoading] = useState(false)

  // Laboratory states
  const [labTests, setLabTests] = useState([])
  const [labTestsLoading, setLabTestsLoading] = useState(false)
  const [labTestsError, setLabTestsError] = useState('')

  // Laboratory form states
  const [labForm, setLabForm] = useState({
    patientId: '',
    testName: '',
    description: ''
  })
  const [labFormMessage, setLabFormMessage] = useState('')
  const [labFormLoading, setLabFormLoading] = useState(false)
  const [labResultForm, setLabResultForm] = useState({})

  // Billing states
  const [bills, setBills] = useState([])
  const [billsLoading, setBillsLoading] = useState(false)
  const [billsError, setBillsError] = useState('')

  // Create Bill form
  const [billForm, setBillForm] = useState({
    billType: 'CONSULTATION',
    patientId: '',
    appointmentId: '',
    description: '',
    totalAmount: '',
    labTestId: ''
  })
  const [billFormMessage, setBillFormMessage] = useState('')
  const [billFormLoading, setBillFormLoading] = useState(false)

  // Payment form
  const [paymentForms, setPaymentForms] = useState({})
  const [paymentMessage, setPaymentMessage] = useState('')

  // Patients page states
  const [patients, setPatients] = useState([])
  const [patientSearch, setPatientSearch] = useState('')
  const [patientsLoading, setPatientsLoading] = useState(false)
  const [patientsError, setPatientsError] = useState('')

  // Doctors page states
  const [doctors, setDoctors] = useState([])
  const [doctorsLoading, setDoctorsLoading] = useState(false)
  const [doctorsError, setDoctorsError] = useState('')

  // Doctor availability states
  const [availabilityStatus, setAvailabilityStatus] = useState('AVAILABLE')
  const [availabilityNote, setAvailabilityNote] = useState('')
  const [availabilityMessage, setAvailabilityMessage] = useState('')
  const [availabilityLoading, setAvailabilityLoading] = useState(false)

  // Patient appointment booking states
  const [appointmentForm, setAppointmentForm] = useState({
    doctorId: '',
    date: '',
    reason: ''
  })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMessage, setBookingMessage] = useState('')

  // Staff page states
  const [staff, setStaff] = useState([])
  const [staffLoading, setStaffLoading] = useState(false)
  const [staffError, setStaffError] = useState('')

  // Password reset states
  const [resetUserId, setResetUserId] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [resetPasswordMessage, setResetPasswordMessage] = useState('')
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false)

  // Logout function
  const handleLogout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setStats(null)
    setPatients([])
    setDoctors([])
    setStaff([])
    setAppointments([])
    setBills([])
    setLabTests([])
    setEmail('')
    setPassword('')
    setActivePage('Dashboard')
  }, [])

  // Helper for authorized fetch with auto-logout on 401
  const authFetch = useCallback(
    async (url, options = {}) => {
      const token = localStorage.getItem('token')
      const response = await fetch(url, {
        ...options,
        headers: {
          ...(options.headers || {}),
          Authorization: `Bearer ${token}`
        }
      })

      if (response.status === 401) {
        handleLogout()
        throw new Error('Session expired. Please login again.')
      }

      return response
    },
    [handleLogout]
  )

  // CSV Export Helper for Reports
  const exportToCSV = (filename, headers, rows) => {
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
    const csvContent = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.setAttribute('download', `${filename}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Helper to render color-coded status badges
  const renderStatusBadge = (status) => {
    const normalized = (status || '').toUpperCase()
    let badgeClass = 'status-badge default'
    if (['COMPLETED', 'PAID', 'AVAILABLE', 'RELEASED'].includes(normalized)) {
      badgeClass = 'status-badge success'
    } else if (['CONFIRMED', 'PARTIAL'].includes(normalized)) {
      badgeClass = 'status-badge info'
    } else if (['PENDING', 'ON_LEAVE'].includes(normalized)) {
      badgeClass = 'status-badge warning'
    } else if (['CANCELLED', 'UNAVAILABLE', 'UNPAID'].includes(normalized)) {
      badgeClass = 'status-badge danger'
    }
    return <span className={badgeClass}>{status}</span>
  }

  // 1. Load dashboard statistics
  useEffect(() => {
    if (!user || !['ADMIN', 'RECEPTIONIST'].includes(user.role)) return
    if (!['Dashboard', 'Reports'].includes(activePage)) return

    const loadStats = async () => {
      setStatsLoading(true)
      setStatsError('')

      try {
        const response = await authFetch(
          'http://localhost:5000/api/protected/dashboard-stats'
        )
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load statistics.')
        }

        setStats(data.stats)
      } catch (error) {
        setStatsError(error.message || 'Cannot connect to backend.')
      } finally {
        setStatsLoading(false)
      }
    }

    loadStats()
  }, [user, activePage, authFetch])

  // 2. Load doctors
  useEffect(() => {
    if (
      !user ||
      !['ADMIN', 'PATIENT', 'RECEPTIONIST', 'DOCTOR'].includes(user.role) ||
      !['Doctors', 'Reports', 'Appointments'].includes(activePage)
    ) {
      return
    }

    const loadDoctors = async () => {
      setDoctorsLoading(true)
      setDoctorsError('')

      try {
        const response = await authFetch('http://localhost:5000/api/staff/doctors')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load doctors.')
        }

        setDoctors(data.doctors || [])
      } catch (error) {
        setDoctorsError(error.message || 'Cannot connect to backend.')
      } finally {
        setDoctorsLoading(false)
      }
    }

    loadDoctors()
  }, [user, activePage, authFetch])

  // 3. Load all staff when Admin opens Staff page
  useEffect(() => {
    if (!user || user.role !== 'ADMIN' || activePage !== 'Staff') {
      return
    }

    const loadStaff = async () => {
      setStaffLoading(true)
      setStaffError('')

      try {
        const response = await authFetch('http://localhost:5000/api/staff/all')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load staff.')
        }

        setStaff(data.staff || [])
      } catch (error) {
        setStaffError(error.message || 'Cannot connect to backend.')
      } finally {
        setStaffLoading(false)
      }
    }

    loadStaff()
  }, [user, activePage, authFetch])

  // 4. Load appointments
  useEffect(() => {
    if (
      !user ||
      !['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'].includes(user.role) ||
      !['Appointments', 'Billing', 'Reports', 'Dashboard'].includes(activePage)
    ) {
      return
    }

    const loadAppointments = async () => {
      setAppointmentsLoading(true)
      setAppointmentsError('')

      try {
        const response = await authFetch('http://localhost:5000/api/appointments/all')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to load appointments.')
        }

        setAppointments(data.appointments || [])
      } catch (error) {
        setAppointmentsError(error.message)
      } finally {
        setAppointmentsLoading(false)
      }
    }

    loadAppointments()
  }, [user, activePage, authFetch])

  // 5. Load medical records (also loaded when Doctor views Patient History)
  useEffect(() => {
    if (
      !user ||
      !['ADMIN', 'DOCTOR', 'PATIENT'].includes(user.role) ||
      !['Medical Records', 'Dashboard', 'Appointments', 'Prescriptions'].includes(
        activePage
      )
    ) {
      return
    }

    const loadMedicalRecords = async () => {
      setMedicalRecordsLoading(true)
      setMedicalRecordsError('')

      try {
        const response = await authFetch(
          'http://localhost:5000/api/medical-records/all'
        )
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load medical records.')
        }

        setMedicalRecords(data.records || [])
      } catch (error) {
        setMedicalRecordsError(error.message)
      } finally {
        setMedicalRecordsLoading(false)
      }
    }

    loadMedicalRecords()
  }, [user, activePage, authFetch])

  // 6. Load prescriptions
  useEffect(() => {
    if (
      !user ||
      !['ADMIN', 'DOCTOR', 'PATIENT'].includes(user.role) ||
      !['Prescriptions', 'Dashboard', 'Appointments', 'Medical Records'].includes(
        activePage
      )
    ) {
      return
    }

    const loadPrescriptions = async () => {
      setPrescriptionsLoading(true)
      setPrescriptionsError('')

      try {
        const response = await authFetch(
          'http://localhost:5000/api/prescriptions/all'
        )
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load prescriptions.')
        }

        setPrescriptions(data.prescriptions || [])
      } catch (error) {
        setPrescriptionsError(error.message)
      } finally {
        setPrescriptionsLoading(false)
      }
    }

    loadPrescriptions()
  }, [user, activePage, authFetch])

  // 7. Load laboratory tests
  useEffect(() => {
    if (
      !user ||
      !['ADMIN', 'DOCTOR', 'LAB_STAFF', 'PATIENT', 'RECEPTIONIST'].includes(user.role) ||
      ![
        'Laboratory',
        'Billing',
        'Dashboard',
        'Appointments',
        'Medical Records',
        'Prescriptions'
      ].includes(activePage)
    ) {
      return
    }

    const loadLabTests = async () => {
      setLabTestsLoading(true)
      setLabTestsError('')

      try {
        const response = await authFetch('http://localhost:5000/api/laboratory/all')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load laboratory tests.')
        }

        setLabTests(data.labTests || [])
      } catch (error) {
        setLabTestsError(error.message)
      } finally {
        setLabTestsLoading(false)
      }
    }

    loadLabTests()
  }, [user, activePage, authFetch])

  // 8. Load patients
  useEffect(() => {
    if (!user) return

    const canAdminOrRecepLoad =
      ['ADMIN', 'RECEPTIONIST'].includes(user.role) &&
      ['Patients', 'Billing', 'Reports', 'Appointments'].includes(activePage)

    const canDoctorLoad =
      user.role === 'DOCTOR' &&
      ['Medical Records', 'Prescriptions', 'Laboratory'].includes(activePage)

    if (!canAdminOrRecepLoad && !canDoctorLoad) return

    const loadPatients = async () => {
      setPatientsLoading(true)
      setPatientsError('')

      try {
        const response = await authFetch('http://localhost:5000/api/patients/all')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load patients.')
        }

        setPatients(data.patients || [])
      } catch (error) {
        setPatientsError(error.message || 'Cannot connect to backend.')
      } finally {
        setPatientsLoading(false)
      }
    }

    loadPatients()
  }, [user, activePage, authFetch])

  // 9. Load bills
  useEffect(() => {
    if (
      !user ||
      !['ADMIN', 'RECEPTIONIST', 'PATIENT'].includes(user.role) ||
      !['Billing', 'Reports', 'Dashboard'].includes(activePage)
    ) {
      return
    }

    const loadBills = async () => {
      setBillsLoading(true)
      setBillsError('')

      try {
        const response = await authFetch('http://localhost:5000/api/billing/all')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load bills.')
        }

        setBills(data.bills || [])
      } catch (error) {
        setBillsError(error.message)
      } finally {
        setBillsLoading(false)
      }
    }

    loadBills()
  }, [user, activePage, authFetch])

  // Handle new staff registration
  const handleCreateStaff = async (e) => {
    e.preventDefault()
    setStaffFormMessage('')
    setStaffFormLoading(true)

    try {
      const payload = {
        ...staffForm,
        experience: staffForm.experience === '' ? null : Number(staffForm.experience),
        consultationFee:
          staffForm.consultationFee === '' ? 0 : Number(staffForm.consultationFee)
      }

      const response = await authFetch('http://localhost:5000/api/staff/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Staff registration failed.')
      }

      setStaffFormMessage('Staff member registered successfully!')
      setStaffForm({
        name: '',
        email: '',
        password: '',
        role: 'RECEPTIONIST',
        specialization: '',
        qualification: '',
        experience: '',
        consultationFee: ''
      })

      const staffResponse = await authFetch('http://localhost:5000/api/staff/all')
      const staffData = await staffResponse.json()
      if (staffResponse.ok) setStaff(staffData.staff || [])
    } catch (error) {
      setStaffFormMessage(error.message || 'Unable to register staff.')
    } finally {
      setStaffFormLoading(false)
    }
  }

  // Admin or Receptionist resets a user's password
  const handleResetPassword = async (e) => {
    e.preventDefault()

    if (!resetUserId || !newPassword || newPassword.length < 8) {
      setResetPasswordMessage('Password must be at least 8 characters.')
      return
    }

    setResetPasswordLoading(true)
    setResetPasswordMessage('')

    try {
      const response = await authFetch(
        `http://localhost:5000/api/auth/reset-password/${resetUserId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newPassword })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Password reset failed.')
      }

      setResetPasswordMessage('Password reset successfully!')
      setNewPassword('')
      setResetUserId(null)
    } catch (error) {
      setResetPasswordMessage(error.message)
    } finally {
      setResetPasswordLoading(false)
    }
  }

  // Handle new patient registration
  const handleCreatePatient = async (e) => {
    e.preventDefault()
    setPatientFormMessage('')
    setPatientFormLoading(true)

    try {
      const payload = {
        ...patientForm,
        dateOfBirth: patientForm.dateOfBirth || null
      }

      const response = await authFetch('http://localhost:5000/api/patients/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Patient registration failed.')
      }

      setPatientFormMessage('Patient registered successfully!')
      setPatientForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        cnic: '',
        gender: '',
        dateOfBirth: '',
        address: '',
        bloodGroup: ''
      })

      const patientsResponse = await authFetch('http://localhost:5000/api/patients/all')
      const patientsData = await patientsResponse.json()
      if (patientsResponse.ok) setPatients(patientsData.patients || [])
    } catch (error) {
      setPatientFormMessage(error.message || 'Unable to register patient.')
    } finally {
      setPatientFormLoading(false)
    }
  }

  // Handle patient details update
  const handleUpdatePatient = async (e) => {
    e.preventDefault()
    setEditPatientMessage('')
    setEditPatientLoading(true)

    try {
      const response = await authFetch(
        `http://localhost:5000/api/patients/update/${editPatientId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(editPatientForm)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Patient update failed.')
      }

      setEditPatientMessage('Patient details updated successfully!')

      const patientsResponse = await authFetch('http://localhost:5000/api/patients/all')
      const patientsData = await patientsResponse.json()
      if (patientsResponse.ok) setPatients(patientsData.patients || [])

      setShowEditPatientForm(false)
      setEditPatientId(null)
    } catch (error) {
      setEditPatientMessage(error.message)
    } finally {
      setEditPatientLoading(false)
    }
  }

  // Update appointment status
  const handleUpdateAppointmentStatus = async (appointmentId, status) => {
    try {
      const response = await authFetch(
        `http://localhost:5000/api/appointments/${appointmentId}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update appointment.')
      }

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment.id === appointmentId
            ? { ...appointment, status: data.appointment.status }
            : appointment
        )
      )

      alert(data.message)
    } catch (error) {
      alert(error.message)
    }
  }

  // Book appointment as Patient
  const handleBookAppointment = async (e) => {
    e.preventDefault()
    setBookingMessage('')
    setBookingLoading(true)

    try {
      const response = await authFetch('http://localhost:5000/api/appointments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorId: appointmentForm.doctorId,
          date: appointmentForm.date,
          reason: appointmentForm.reason
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Appointment booking failed.')
      }

      setBookingMessage('Appointment booked successfully!')
      setAppointmentForm({
        doctorId: '',
        date: '',
        reason: ''
      })
    } catch (error) {
      setBookingMessage(error.message)
    } finally {
      setBookingLoading(false)
    }
  }

  // Book walk-in appointment as Receptionist or Admin
  const handleBookWalkInAppointment = async (e) => {
    e.preventDefault()
    setWalkInMessage('')
    setWalkInLoading(true)

    try {
      const response = await authFetch('http://localhost:5000/api/appointments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: Number(walkInForm.patientId),
          doctorId: Number(walkInForm.doctorId),
          date: walkInForm.date,
          reason: walkInForm.reason
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Walk-in appointment booking failed.')
      }

      setWalkInMessage('Walk-in appointment booked successfully!')
      setWalkInForm({
        patientId: '',
        doctorId: '',
        date: '',
        reason: ''
      })

      const refreshRes = await authFetch('http://localhost:5000/api/appointments/all')
      const refreshData = await refreshRes.json()
      if (refreshRes.ok) setAppointments(refreshData.appointments || [])
    } catch (error) {
      setWalkInMessage(error.message)
    } finally {
      setWalkInLoading(false)
    }
  }

  // Doctor updates own availability
  const handleUpdateAvailability = async (e) => {
    e.preventDefault()
    setAvailabilityMessage('')
    setAvailabilityLoading(true)

    try {
      const response = await authFetch('http://localhost:5000/api/staff/availability', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          availabilityStatus,
          availabilityNote
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update availability.')
      }

      setAvailabilityMessage('Availability updated successfully!')
    } catch (error) {
      setAvailabilityMessage(error.message)
    } finally {
      setAvailabilityLoading(false)
    }
  }

  // Create medical record as Doctor
  const handleCreateMedicalRecord = async (e) => {
    e.preventDefault()
    setMedicalRecordFormMessage('')
    setMedicalRecordFormLoading(true)

    try {
      const response = await authFetch('http://localhost:5000/api/medical-records/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...medicalRecordForm,
          patientId: Number(medicalRecordForm.patientId),
          appointmentId: medicalRecordForm.appointmentId
            ? Number(medicalRecordForm.appointmentId)
            : null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create medical record.')
      }

      setMedicalRecordFormMessage('Medical record created successfully!')
      setMedicalRecordForm({
        patientId: '',
        appointmentId: '',
        symptoms: '',
        diagnosis: '',
        notes: '',
        treatment: ''
      })

      const recordsResponse = await authFetch('http://localhost:5000/api/medical-records/all')
      const recordsData = await recordsResponse.json()
      if (recordsResponse.ok) setMedicalRecords(recordsData.records || [])
    } catch (error) {
      setMedicalRecordFormMessage(error.message)
    } finally {
      setMedicalRecordFormLoading(false)
    }
  }

  // Multi-medicine handlers
  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicinesList]
    updated[index][field] = value
    setMedicinesList(updated)
  }

  const handleAddMedicineRow = () => {
    setMedicinesList([
      ...medicinesList,
      { medicineName: '', dosage: '', frequency: '', duration: '' }
    ])
  }

  const handleRemoveMedicineRow = (index) => {
    if (medicinesList.length === 1) return
    setMedicinesList(medicinesList.filter((_, i) => i !== index))
  }

  // Create prescription
  const handleCreatePrescription = async (e) => {
    e.preventDefault()
    setPrescriptionFormLoading(true)
    setPrescriptionFormMessage('')

    try {
      const payload = {
        patientId: Number(prescriptionPatientId),
        medicineName: medicinesList.map((m) => m.medicineName.trim()).join(' | '),
        dosage: medicinesList.map((m) => m.dosage.trim()).join(' | '),
        frequency: medicinesList.map((m) => m.frequency.trim()).join(' | '),
        duration: medicinesList.map((m) => m.duration.trim()).join(' | '),
        instructions: prescriptionInstructions
      }

      const response = await authFetch('http://localhost:5000/api/prescriptions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create prescription.')
      }

      setPrescriptionFormMessage('Prescription created successfully!')
      setPrescriptionPatientId('')
      setPrescriptionInstructions('')
      setMedicinesList([{ medicineName: '', dosage: '', frequency: '', duration: '' }])

      const refreshResponse = await authFetch('http://localhost:5000/api/prescriptions/all')
      const refreshData = await refreshResponse.json()
      if (refreshResponse.ok) setPrescriptions(refreshData.prescriptions || [])
    } catch (error) {
      setPrescriptionFormMessage(error.message)
    } finally {
      setPrescriptionFormLoading(false)
    }
  }

  // Helper to split multi-medicine fields for table & PDF
  const parsePrescriptionItems = (prescription) => {
    const meds = (prescription.medicineName || 'N/A').split(' | ')
    const dosages = (prescription.dosage || 'N/A').split(' | ')
    const freqs = (prescription.frequency || 'N/A').split(' | ')
    const durations = (prescription.duration || 'N/A').split(' | ')

    return meds.map((med, idx) => ({
      medicineName: med,
      dosage: dosages[idx] || dosages[0] || '-',
      frequency: freqs[idx] || freqs[0] || '-',
      duration: durations[idx] || durations[0] || '-'
    }))
  }

  // Download Professional Multi-Row Prescription as PDF
  const handleDownloadPrescriptionPDF = async (prescription) => {
    try {
      const doc = new jsPDF('p', 'mm', 'a4')
      const pageWidth = 210
      const pageHeight = 297

      const qrCodeImage = await QRCode.toDataURL(`${window.location.origin}/`, {
        width: 220,
        margin: 1,
        errorCorrectionLevel: 'H'
      })

      doc.setDrawColor(23, 107, 85)
      doc.setLineWidth(0.6)
      doc.rect(8, 8, pageWidth - 16, pageHeight - 16)

      doc.setFillColor(18, 59, 53)
      doc.rect(8, 8, pageWidth - 16, 36, 'F')

      doc.setFillColor(23, 107, 85)
      doc.rect(8, 44, pageWidth - 16, 3, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)
      doc.text('MEDICORE HOSPITAL', pageWidth / 2, 22, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(210, 240, 230)
      doc.text('QUALITY HEALTHCARE, COMPASSIONATE CARE', pageWidth / 2, 29, {
        align: 'center'
      })

      doc.setFontSize(8.5)
      doc.setTextColor(255, 255, 255)
      doc.text(
        'Memon Muhallah, Halani, Sindh, Pakistan  |  Phone: 0318-3257236',
        pageWidth / 2,
        37,
        { align: 'center' }
      )

      doc.setTextColor(18, 59, 53)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(15)
      doc.text('MEDICAL PRESCRIPTION', 15, 58)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(80, 90, 95)
      doc.text(`Prescription No: #${prescription.id}`, 15, 64)
      doc.text(
        `Date: ${new Date(prescription.createdAt).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })}`,
        pageWidth - 15,
        64,
        { align: 'right' }
      )

      doc.setFillColor(246, 250, 249)
      doc.setDrawColor(200, 220, 214)
      doc.setLineWidth(0.4)
      doc.roundedRect(15, 70, pageWidth - 30, 38, 2, 2, 'FD')
      doc.line(108, 74, 108, 104)

      doc.setTextColor(23, 107, 85)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text('PATIENT DETAILS', 20, 78)

      doc.setTextColor(40, 45, 50)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.5)
      doc.text('Name:', 20, 86)
      doc.setFont('helvetica', 'normal')
      doc.text(`${prescription.patient?.user?.name || 'N/A'}`, 35, 86)

      doc.setFont('helvetica', 'bold')
      doc.text('Patient ID:', 20, 93)
      doc.setFont('helvetica', 'normal')
      doc.text(`#${prescription.patientId || prescription.patient?.id || 'N/A'}`, 40, 93)

      if (prescription.patient?.gender || prescription.patient?.bloodGroup) {
        doc.setFont('helvetica', 'bold')
        doc.text('Info:', 20, 100)
        doc.setFont('helvetica', 'normal')
        const extraInfo = [
          prescription.patient?.gender,
          prescription.patient?.bloodGroup ? `Blood: ${prescription.patient.bloodGroup}` : ''
        ]
          .filter(Boolean)
          .join(' | ')
        doc.text(extraInfo, 32, 100)
      }

      doc.setTextColor(23, 107, 85)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text('CONSULTANT DOCTOR', 113, 78)

      doc.setTextColor(40, 45, 50)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.5)
      doc.text('Doctor:', 113, 86)
      doc.setFont('helvetica', 'normal')
      doc.text(`${prescription.doctor?.user?.name || 'N/A'}`, 128, 86)

      doc.setFont('helvetica', 'bold')
      doc.text('Department:', 113, 93)
      doc.setFont('helvetica', 'normal')
      doc.text(`${prescription.doctor?.specialization || 'General Physician'}`, 136, 93)

      if (prescription.doctor?.qualification) {
        doc.setFont('helvetica', 'bold')
        doc.text('Qualification:', 113, 100)
        doc.setFont('helvetica', 'normal')
        doc.text(`${prescription.doctor.qualification}`, 137, 100)
      }

      doc.setTextColor(23, 107, 85)
      doc.setFont('times', 'bolditalic')
      doc.setFontSize(22)
      doc.text('Rx', 15, 122)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.text('PRESCRIBED MEDICATION', 27, 121)

      const tableTop = 127
      const tableWidth = pageWidth - 30
      doc.setFillColor(23, 107, 85)
      doc.rect(15, tableTop, tableWidth, 10, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.5)
      doc.text('#', 18, tableTop + 6.5)
      doc.text('MEDICINE NAME', 26, tableTop + 6.5)
      doc.text('DOSAGE', 86, tableTop + 6.5)
      doc.text('FREQUENCY', 114, tableTop + 6.5)
      doc.text('DURATION', 164, tableTop + 6.5)

      const items = parsePrescriptionItems(prescription)
      let currentY = tableTop + 10

      items.forEach((item, index) => {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)

        const medicineLines = doc.splitTextToSize(item.medicineName, 56)
        const dosageLines = doc.splitTextToSize(item.dosage, 24)
        const frequencyLines = doc.splitTextToSize(item.frequency, 46)
        const durationLines = doc.splitTextToSize(item.duration, 28)

        const maxLines = Math.max(
          medicineLines.length,
          dosageLines.length,
          frequencyLines.length,
          durationLines.length,
          1
        )
        const rowHeight = Math.max(12, maxLines * 5 + 6)

        if (index % 2 === 0) {
          doc.setFillColor(250, 252, 251)
        } else {
          doc.setFillColor(242, 247, 245)
        }
        doc.setDrawColor(210, 222, 218)
        doc.rect(15, currentY, tableWidth, rowHeight, 'FD')

        doc.line(24, currentY, 24, currentY + rowHeight)
        doc.line(84, currentY, 84, currentY + rowHeight)
        doc.line(112, currentY, 112, currentY + rowHeight)
        doc.line(162, currentY, 162, currentY + rowHeight)

        doc.setTextColor(35, 40, 45)
        doc.text(String(index + 1), 18, currentY + 6)
        doc.setFont('helvetica', 'bold')
        doc.text(medicineLines, 26, currentY + 6)
        doc.setFont('helvetica', 'normal')
        doc.text(dosageLines, 86, currentY + 6)
        doc.text(frequencyLines, 114, currentY + 6)
        doc.text(durationLines, 164, currentY + 6)

        currentY += rowHeight
      })

      const instructionsTop = currentY + 10
      doc.setTextColor(18, 59, 53)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(11)
      doc.text('DOCTOR INSTRUCTIONS & ADVICE', 15, instructionsTop)

      const instructionLines = doc.splitTextToSize(
        prescription.instructions ||
          'Take medicines as prescribed. Consult doctor if symptoms persist.',
        tableWidth - 10
      )
      const instructionBoxHeight = Math.max(20, instructionLines.length * 5.5 + 9)

      doc.setFillColor(248, 250, 252)
      doc.setDrawColor(215, 223, 230)
      doc.roundedRect(15, instructionsTop + 4, tableWidth, instructionBoxHeight, 2, 2, 'FD')

      doc.setTextColor(55, 65, 81)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.text(instructionLines, 20, instructionsTop + 11)

      const bottomSectionY = 222

      doc.setDrawColor(100, 116, 139)
      doc.setLineWidth(0.4)
      doc.line(18, bottomSectionY + 22, 72, bottomSectionY + 22)

      doc.setTextColor(30, 41, 59)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text(`${prescription.doctor?.user?.name || 'Medical Officer'}`, 45, bottomSectionY + 27, {
        align: 'center'
      })
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text('Doctor Signature', 45, bottomSectionY + 32, { align: 'center' })

      const stampX = 105
      const stampY = bottomSectionY + 14
      doc.setDrawColor(23, 107, 85)
      doc.setLineWidth(1.1)
      doc.circle(stampX, stampY, 17)
      doc.setLineWidth(0.4)
      doc.circle(stampX, stampY, 14.5)

      doc.setTextColor(23, 107, 85)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.5)
      doc.text('MEDICORE', stampX, stampY - 3, { align: 'center' })
      doc.setFontSize(6.5)
      doc.text('HOSPITAL', stampX, stampY + 1.5, { align: 'center' })
      doc.text('VERIFIED RX', stampX, stampY + 6, { align: 'center' })

      doc.addImage(qrCodeImage, 'PNG', 162, bottomSectionY - 2, 26, 26)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7)
      doc.setTextColor(23, 107, 85)
      doc.text('SCAN TO VERIFY', 175, bottomSectionY + 28, { align: 'center' })
      doc.setFont('helvetica', 'normal')
      doc.text('MEDICORE PORTAL', 175, bottomSectionY + 32, { align: 'center' })

      doc.setDrawColor(200, 215, 210)
      doc.setLineWidth(0.4)
      doc.line(15, 266, pageWidth - 15, 266)

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.setTextColor(180, 40, 40)
      doc.text('Not valid for office work.', pageWidth / 2, 273, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text(
        'Thank you for trusting MediCore Hospital — Wishing you a speedy recovery!',
        pageWidth / 2,
        280,
        { align: 'center' }
      )

      doc.save(`MediCore_Prescription_${prescription.id}.pdf`)
    } catch (error) {
      console.error('Prescription PDF Error:', error)
      alert('Unable to generate prescription PDF. Please try again.')
    }
  }

  // Download Official Laboratory Test Report as PDF
  const handleDownloadLabReportPDF = async (test) => {
    try {
      const doc = new jsPDF('p', 'mm', 'a4')
      const pageWidth = 210
      const pageHeight = 297

      const qrCodeImage = await QRCode.toDataURL(`${window.location.origin}/`, {
        width: 220,
        margin: 1,
        errorCorrectionLevel: 'H'
      })

      doc.setDrawColor(23, 107, 85)
      doc.setLineWidth(0.6)
      doc.rect(8, 8, pageWidth - 16, pageHeight - 16)

      doc.setFillColor(18, 59, 53)
      doc.rect(8, 8, pageWidth - 16, 36, 'F')
      doc.setFillColor(23, 107, 85)
      doc.rect(8, 44, pageWidth - 16, 3, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(22)
      doc.text('MEDICORE DIAGNOSTIC LABORATORY', pageWidth / 2, 22, { align: 'center' })

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(210, 240, 230)
      doc.text('ACCURATE DIAGNOSTICS & PATHOLOGY SERVICES', pageWidth / 2, 29, {
        align: 'center'
      })

      doc.setFontSize(8.5)
      doc.setTextColor(255, 255, 255)
      doc.text(
        'MediCore Hospital, Memon Muhallah, Halani, Sindh | Phone: 0318-3257236',
        pageWidth / 2,
        37,
        { align: 'center' }
      )

      doc.setTextColor(18, 59, 53)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(15)
      doc.text('LABORATORY TEST REPORT', 15, 58)

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(80, 90, 95)
      doc.text(`Lab Report ID: #LAB-${test.id}`, 15, 64)
      doc.text(
        `Report Date: ${new Date(test.updatedAt || test.createdAt).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })}`,
        pageWidth - 15,
        64,
        { align: 'right' }
      )

      doc.setFillColor(246, 250, 249)
      doc.setDrawColor(200, 220, 214)
      doc.roundedRect(15, 70, pageWidth - 30, 34, 2, 2, 'FD')
      doc.line(108, 74, 108, 100)

      doc.setTextColor(23, 107, 85)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text('PATIENT INFORMATION', 20, 78)

      doc.setTextColor(40, 45, 50)
      doc.setFontSize(9.5)
      doc.text('Name:', 20, 86)
      doc.setFont('helvetica', 'normal')
      doc.text(`${test.patient?.user?.name || 'N/A'}`, 35, 86)

      doc.setFont('helvetica', 'bold')
      doc.text('Patient ID:', 20, 94)
      doc.setFont('helvetica', 'normal')
      doc.text(`#${test.patientId || test.patient?.id || 'N/A'}`, 40, 94)

      doc.setTextColor(23, 107, 85)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text('REFERRED BY', 113, 78)

      doc.setTextColor(40, 45, 50)
      doc.setFontSize(9.5)
      doc.text('Doctor:', 113, 86)
      doc.setFont('helvetica', 'normal')
      doc.text(`${test.doctor?.user?.name || 'N/A'}`, 128, 86)

      doc.setFont('helvetica', 'bold')
      doc.text('Status:', 113, 94)
      doc.setFont('helvetica', 'normal')
      doc.text(`${test.status}`, 128, 94)

      const tableTop = 115
      const tableWidth = pageWidth - 30
      doc.setFillColor(23, 107, 85)
      doc.rect(15, tableTop, tableWidth, 10, 'F')

      doc.setTextColor(255, 255, 255)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('TEST NAME', 20, tableTop + 6.5)
      doc.text('CLINICAL NOTES', 85, tableTop + 6.5)
      doc.text('TEST RESULT / FINDINGS', 135, tableTop + 6.5)

      const nameLines = doc.splitTextToSize(test.testName || 'N/A', 60)
      const descLines = doc.splitTextToSize(test.description || 'Routine Screening', 45)
      const resultLines = doc.splitTextToSize(test.result || 'Pending', 55)

      const maxLines = Math.max(nameLines.length, descLines.length, resultLines.length, 2)
      const rowHeight = Math.max(22, maxLines * 5.5 + 10)
      const rowTop = tableTop + 10

      doc.setFillColor(250, 252, 251)
      doc.setDrawColor(210, 222, 218)
      doc.rect(15, rowTop, tableWidth, rowHeight, 'FD')
      doc.line(82, tableTop, 82, rowTop + rowHeight)
      doc.line(132, tableTop, 132, rowTop + rowHeight)

      doc.setTextColor(30, 41, 59)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.5)
      doc.text(nameLines, 20, rowTop + 7)

      doc.setFont('helvetica', 'normal')
      doc.text(descLines, 85, rowTop + 7)

      doc.setFont('helvetica', 'bold')
      doc.setTextColor(18, 59, 53)
      doc.text(resultLines, 135, rowTop + 7)

      const bottomSectionY = 222

      doc.setDrawColor(100, 116, 139)
      doc.line(18, bottomSectionY + 22, 75, bottomSectionY + 22)
      doc.setTextColor(30, 41, 59)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('Pathologist / Lab Technologist', 46.5, bottomSectionY + 27, { align: 'center' })
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text('Authorized Lab Signature', 46.5, bottomSectionY + 32, { align: 'center' })

      const stampX = 105
      const stampY = bottomSectionY + 14
      doc.setDrawColor(23, 107, 85)
      doc.setLineWidth(1.1)
      doc.circle(stampX, stampY, 17)
      doc.setLineWidth(0.4)
      doc.circle(stampX, stampY, 14.5)

      doc.setTextColor(23, 107, 85)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8.5)
      doc.text('MEDICORE', stampX, stampY - 3, { align: 'center' })
      doc.setFontSize(6.5)
      doc.text('DIAGNOSTIC LAB', stampX, stampY + 1.5, { align: 'center' })
      doc.text('VERIFIED REPORT', stampX, stampY + 6, { align: 'center' })

      doc.addImage(qrCodeImage, 'PNG', 162, bottomSectionY - 2, 26, 26)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7)
      doc.setTextColor(23, 107, 85)
      doc.text('SCAN TO VERIFY', 175, bottomSectionY + 28, { align: 'center' })
      doc.setFont('helvetica', 'normal')
      doc.text('MEDICORE PORTAL', 175, bottomSectionY + 32, { align: 'center' })

      doc.setDrawColor(200, 215, 210)
      doc.line(15, 266, pageWidth - 15, 266)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(100, 116, 139)
      doc.text(
        'Electronically verified laboratory report. Please correlate clinically with your physician.',
        pageWidth / 2,
        274,
        { align: 'center' }
      )

      doc.save(`MediCore_Lab_Report_${test.id}.pdf`)
    } catch (error) {
      console.error('Lab Report PDF Error:', error)
      alert('Unable to generate lab report PDF. Please try again.')
    }
  }

  // Doctor creates a laboratory test
  const handleCreateLabTest = async (e) => {
    e.preventDefault()
    setLabFormLoading(true)
    setLabFormMessage('')

    try {
      const response = await authFetch('http://localhost:5000/api/laboratory/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...labForm,
          patientId: Number(labForm.patientId)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create laboratory test.')
      }

      setLabFormMessage('Laboratory test requested successfully!')
      setLabForm({
        patientId: '',
        testName: '',
        description: ''
      })

      const refreshResponse = await authFetch('http://localhost:5000/api/laboratory/all')
      const refreshData = await refreshResponse.json()
      if (refreshResponse.ok) setLabTests(refreshData.labTests || [])
    } catch (error) {
      setLabFormMessage(error.message)
    } finally {
      setLabFormLoading(false)
    }
  }

  // Admin or Receptionist creates a bill
  const handleCreateBill = async (e) => {
    e.preventDefault()
    setBillFormLoading(true)
    setBillFormMessage('')
    setBillsError('')

    try {
      const response = await authFetch('http://localhost:5000/api/billing/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...billForm,
          patientId: Number(billForm.patientId),
          appointmentId: billForm.appointmentId ? Number(billForm.appointmentId) : null,
          labTestId: billForm.labTestId ? Number(billForm.labTestId) : null,
          totalAmount: Number(billForm.totalAmount)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create bill.')
      }

      setBillFormMessage('Bill created successfully!')
      setBillForm({
        billType: 'CONSULTATION',
        patientId: '',
        appointmentId: '',
        description: '',
        totalAmount: '',
        labTestId: ''
      })

      const refreshResponse = await authFetch('http://localhost:5000/api/billing/all')
      const refreshData = await refreshResponse.json()
      if (refreshResponse.ok) setBills(refreshData.bills || [])
    } catch (error) {
      setBillFormMessage(error.message)
    } finally {
      setBillFormLoading(false)
    }
  }

  // Print individual bill invoice
  const handlePrintInvoice = (bill) => {
    const invoiceWindow = window.open('', '_blank', 'width=800,height=700')

    if (!invoiceWindow) {
      alert('Please allow pop-ups to print the invoice.')
      return
    }

    const remaining = Number(bill.totalAmount) - Number(bill.paidAmount)

    const paymentRows = (bill.payments || [])
      .map(
        (payment) => `
      <tr>
        <td>${new Date(payment.createdAt).toLocaleString()}</td>
        <td>Rs. ${Number(payment.amount).toFixed(2)}</td>
        <td>${payment.paymentMethod}</td>
        <td>${payment.receivedBy?.name || 'N/A'}</td>
      </tr>
    `
      )
      .join('')

    invoiceWindow.document.write(`
      <html>
        <head>
          <title>Invoice - ${bill.billNumber}</title>
          <style>
            @page { size: A4; margin: 12mm; }
            body {
              font-family: Arial, sans-serif;
              padding: 15px;
              margin: 0;
              color: #333;
              font-size: 12px;
              border: 2px solid #123b35;
              min-height: 250mm;
              box-sizing: border-box;
            }
            h1 {
              text-align: center;
              font-size: 28px;
              font-weight: bold;
              color: #123b35;
              margin: 5px 0;
              letter-spacing: 1px;
            }
            h2 {
              text-align: center;
              font-size: 15px;
              color: #555;
              font-weight: normal;
              margin: 5px 0 12px;
            }
            h3 { font-size: 14px; margin: 15px 0 5px; color: #123b35; }
            p { margin: 8px 0; }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              font-size: 11px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 7px;
              text-align: left;
            }
            th {
              background: #123b35;
              color: white;
              font-weight: bold;
              padding: 9px;
            }
            .summary {
              margin-top: 15px;
              line-height: 1.8;
              padding: 12px;
              background: #f1f7f5;
              border-left: 4px solid #176b55;
              border-radius: 5px;
            }
            @media print {
              body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <h1>MediCore Hospital</h1>
          <h2>Quality Healthcare, Compassionate Care</h2>
          <p style="text-align:center;"><strong>OFFICIAL PATIENT INVOICE</strong></p>
          <p style="text-align:center;">Memon Muhallah, Halani, Sindh, Pakistan | Phone: 0318-3257236</p>

          <p><strong>Bill Number:</strong> ${bill.billNumber}</p>
          <p><strong>Patient:</strong> ${bill.patient?.user?.name || 'N/A'}</p>
          <p><strong>Date:</strong> ${new Date(bill.createdAt).toLocaleDateString()}</p>
          <p><strong>Description:</strong> ${bill.description || 'N/A'}</p>

          <div class="summary">
            <strong>Total Amount:</strong> Rs. ${Number(bill.totalAmount).toFixed(2)}<br>
            <strong>Paid Amount:</strong> Rs. ${Number(bill.paidAmount).toFixed(2)}<br>
            <strong>Remaining Balance:</strong> Rs. ${remaining.toFixed(2)}<br>
            <strong>Status:</strong> ${bill.status}
          </div>

          <h3>Payment History</h3>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Received By</th>
              </tr>
            </thead>
            <tbody>
              ${paymentRows || '<tr><td colspan="4">No payments recorded</td></tr>'}
            </tbody>
          </table>

          <p style="text-align:center;margin-top:40px;">
            Thank you for choosing MediCore Hospital!
          </p>
        </body>
      </html>
    `)

    invoiceWindow.document.close()
    invoiceWindow.onload = () => {
      invoiceWindow.focus()
      invoiceWindow.print()
    }
  }

  // Admin or Receptionist records a payment
  const handleRecordPayment = async (billId) => {
    const payment = paymentForms[billId]

    if (!payment || !payment.amount || Number(payment.amount) <= 0) {
      setPaymentMessage('Please enter a valid payment amount.')
      return
    }

    setPaymentMessage('')
    setBillsError('')

    try {
      const response = await authFetch(
        `http://localhost:5000/api/billing/${billId}/payment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payment,
            amount: Number(payment.amount)
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to record payment.')
      }

      setPaymentMessage('Payment recorded successfully!')
      setPaymentForms((prev) => ({
        ...prev,
        [billId]: {
          amount: '',
          paymentMethod: 'CASH',
          transactionReference: ''
        }
      }))

      const refreshResponse = await authFetch('http://localhost:5000/api/billing/all')
      const refreshData = await refreshResponse.json()
      if (refreshResponse.ok) setBills(refreshData.bills || [])
    } catch (error) {
      setPaymentMessage(error.message)
    }
  }

  // Lab Staff updates laboratory test result
  const handleUpdateLabResult = async (testId) => {
    const result = labResultForm[testId] || ''

    if (!result.trim()) {
      setLabTestsError('Please enter the laboratory test result.')
      return
    }

    setLabTestsError('')

    try {
      const response = await authFetch(
        `http://localhost:5000/api/laboratory/${testId}/result`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ result })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update laboratory result.')
      }

      setLabResultForm((previous) => ({
        ...previous,
        [testId]: ''
      }))

      const refreshResponse = await authFetch('http://localhost:5000/api/laboratory/all')
      const refreshData = await refreshResponse.json()
      if (refreshResponse.ok) setLabTests(refreshData.labTests || [])
    } catch (error) {
      setLabTestsError(error.message)
    }
  }

  // Release medical record as Doctor
  const handleReleaseMedicalRecord = async (recordId) => {
    try {
      const response = await authFetch(
        `http://localhost:5000/api/medical-records/${recordId}/release`,
        {
          method: 'PATCH'
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to release medical record.')
      }

      setMedicalRecords((previousRecords) =>
        previousRecords.map((record) =>
          record.id === recordId ? { ...record, isReleased: true } : record
        )
      )

      alert('Medical record released successfully!')
    } catch (error) {
      alert(error.message)
    }
  }

  // Login function
  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Login failed.')
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setUser(data.user)
    } catch {
      setMessage('Cannot connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  // Show login page if user is not logged in
  if (!user) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>MediCore Hospital</h1>
          <p>Login to your account</p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {message && <p className="login-message">{message}</p>}
        </div>
      </div>
    )
  }

  // Sidebar menu
  const menuItems = [
    'Dashboard',
    'Patients',
    'Doctors',
    'Staff',
    'Appointments',
    'Medical Records',
    'Prescriptions',
    'Laboratory',
    'Billing',
    'Reports'
  ]

  // Admin Dashboard cards
  const adminDashboardCards = [
    {
      title: 'Patients',
      description: 'Registered patients',
      count: stats?.patients
    },
    {
      title: 'Doctors',
      description: 'Registered doctors',
      count: stats?.doctors
    },
    {
      title: 'Staff',
      description: 'Clinic staff accounts',
      count: stats?.staff
    },
    {
      title: 'Appointments',
      description: 'Total appointments',
      count: stats?.appointments
    },
    {
      title: 'Medical Records',
      description: 'Total medical records',
      count: stats?.medicalRecords
    },
    {
      title: 'Prescriptions',
      description: 'Medicine prescriptions',
      count: null
    }
  ]

  // Role-specific Dashboard cards for non-Admin users
  const getRoleDashboardCards = () => {
    if (user.role === 'DOCTOR') {
      return [
        {
          title: 'Appointments',
          description: 'Pending & confirmed consultations',
          count: appointments.filter((a) => a.status !== 'CANCELLED').length
        },
        {
          title: 'Medical Records',
          description: 'Patient diagnosis records',
          count: medicalRecords.length
        },
        {
          title: 'Prescriptions',
          description: 'Issued prescriptions',
          count: prescriptions.length
        },
        {
          title: 'Laboratory',
          description: 'Requested lab tests',
          count: labTests.length
        }
      ]
    }

    if (user.role === 'RECEPTIONIST') {
      return [
        {
          title: 'Patients',
          description: 'Manage patient registrations',
          count: stats?.patients ?? '-'
        },
        {
          title: 'Appointments',
          description: 'Schedule & manage visits',
          count: appointments.length
        },
        {
          title: 'Billing',
          description: 'Unpaid / partial invoices',
          count: bills.filter((b) => b.status !== 'PAID').length
        },
        {
          title: 'Reports',
          description: 'Daily billing & patient overview',
          count: 'View'
        }
      ]
    }

    if (user.role === 'LAB_STAFF') {
      return [
        {
          title: 'Laboratory',
          description: 'Pending lab test requests',
          count: labTests.filter((t) => t.status !== 'COMPLETED').length
        },
        {
          title: 'Laboratory',
          description: 'Completed test reports',
          count: labTests.filter((t) => t.status === 'COMPLETED').length
        }
      ]
    }

    if (user.role === 'PATIENT') {
      return [
        {
          title: 'Doctors',
          description: 'Book a new consultation',
          count: 'Book'
        },
        {
          title: 'Appointments',
          description: 'Your scheduled visits',
          count: appointments.length
        },
        {
          title: 'Prescriptions',
          description: 'Download medical prescriptions',
          count: prescriptions.length
        },
        {
          title: 'Laboratory',
          description: 'View & download lab reports',
          count: labTests.length
        },
        {
          title: 'Billing',
          description: 'View invoices & payment status',
          count: bills.length
        }
      ]
    }

    return []
  }

  return (
    <div className="dashboard">
      {/* Patient Clinical History Quick-View Modal */}
      {selectedHistoryPatient && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedHistoryPatient(null)}
        >
          <div className="history-modal" onClick={(e) => e.stopPropagation()}>
            <div className="history-modal-header">
              <div>
                <h3>Patient Clinical History</h3>
                <p>
                  <strong>{selectedHistoryPatient.name}</strong> (Patient ID: #
                  {selectedHistoryPatient.id})
                </p>
              </div>
              <button
                type="button"
                className="close-modal-btn"
                onClick={() => setSelectedHistoryPatient(null)}
              >
                ✕ Close
              </button>
            </div>

            <div className="history-modal-body">
              <h4>Medical Records</h4>
              {medicalRecords.filter(
                (r) => r.patientId === selectedHistoryPatient.id
              ).length === 0 ? (
                <p className="muted-text">No previous medical records found.</p>
              ) : (
                <ul className="history-list">
                  {medicalRecords
                    .filter((r) => r.patientId === selectedHistoryPatient.id)
                    .map((rec) => (
                      <li key={rec.id}>
                        <strong>Diagnosis:</strong> {rec.diagnosis} |{' '}
                        <strong>Symptoms:</strong> {rec.symptoms} (
                        {new Date(rec.createdAt).toLocaleDateString()})
                      </li>
                    ))}
                </ul>
              )}

              <h4>Prescriptions</h4>
              {prescriptions.filter(
                (p) => p.patientId === selectedHistoryPatient.id
              ).length === 0 ? (
                <p className="muted-text">No previous prescriptions found.</p>
              ) : (
                <ul className="history-list">
                  {prescriptions
                    .filter((p) => p.patientId === selectedHistoryPatient.id)
                    .map((rx) => (
                      <li key={rx.id}>
                        <strong>Medicines:</strong> {rx.medicineName} —{' '}
                        <em>{rx.dosage}</em> (
                        {new Date(rx.createdAt).toLocaleDateString()})
                      </li>
                    ))}
                </ul>
              )}

              <h4>Laboratory Tests</h4>
              {labTests.filter((t) => t.patientId === selectedHistoryPatient.id)
                .length === 0 ? (
                <p className="muted-text">No laboratory tests found.</p>
              ) : (
                <ul className="history-list">
                  {labTests
                    .filter((t) => t.patientId === selectedHistoryPatient.id)
                    .map((lab) => (
                      <li key={lab.id}>
                        <strong>{lab.testName}:</strong>{' '}
                        {lab.result || 'Pending Result'} ({lab.status})
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>MediCore Hospital</h2>
        <p className="sidebar-role">{user.role} PANEL</p>

        <nav>
          {menuItems
            .filter((item) => {
              if (item === 'Patients') {
                return ['ADMIN', 'RECEPTIONIST'].includes(user.role)
              }
              if (item === 'Doctors') {
                return ['ADMIN', 'PATIENT', 'DOCTOR', 'RECEPTIONIST'].includes(user.role)
              }
              if (item === 'Staff') {
                return user.role === 'ADMIN'
              }
              if (item === 'Appointments') {
                return ['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'].includes(user.role)
              }
              if (item === 'Medical Records' || item === 'Prescriptions') {
                return ['ADMIN', 'DOCTOR', 'PATIENT'].includes(user.role)
              }
              if (item === 'Laboratory') {
                return ['ADMIN', 'DOCTOR', 'LAB_STAFF', 'PATIENT', 'RECEPTIONIST'].includes(
                  user.role
                )
              }
              if (item === 'Billing') {
                return ['ADMIN', 'RECEPTIONIST', 'PATIENT'].includes(user.role)
              }
              if (item === 'Reports') {
                return ['ADMIN', 'RECEPTIONIST'].includes(user.role)
              }
              return true
            })
            .map((item) => (
              <button
                key={item}
                className={activePage === item ? 'active' : ''}
                onClick={() => setActivePage(item)}
              >
                {item}
              </button>
            ))}
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Header */}
        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>MediCore Hospital Management System</p>
          </div>

          <div className="user-info">
            <strong>{user.name}</strong>
            <span>{user.role}</span>
          </div>
        </header>

        {/* Dashboard Page */}
        {activePage === 'Dashboard' ? (
          <>
            <h1>Welcome, {user.name}!</h1>
            <p className="welcome-text">
              Welcome to MediCore Hospital Management System. Manage patients, doctors,
              appointments, medical records, laboratory tests, and billing from one place.
            </p>

            {user.role === 'ADMIN' ? (
              <>
                {statsLoading && <p>Loading dashboard statistics...</p>}
                {statsError && <p className="login-message">{statsError}</p>}

                <div className="dashboard-cards">
                  {adminDashboardCards.map((card) => (
                    <button
                      className="dashboard-card"
                      key={card.title}
                      onClick={() => setActivePage(card.title)}
                    >
                      <h3>{card.title}</h3>
                      <h1>
                        {card.count === null
                          ? 'View'
                          : statsLoading
                            ? '...'
                            : (card.count ?? '-')}
                      </h1>
                      <p>{card.description}</p>
                      <span>Open section →</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="dashboard-cards">
                {getRoleDashboardCards().map((card, idx) => (
                  <button
                    className="dashboard-card"
                    key={`${card.title}-${idx}`}
                    onClick={() => setActivePage(card.title)}
                  >
                    <h3>{card.description}</h3>
                    <h1>{card.count}</h1>
                    <p>{card.title} Module</p>
                    <span>Open section →</span>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : activePage === 'Patients' && ['ADMIN', 'RECEPTIONIST'].includes(user.role) ? (
          /* Patients Page */
          <section className="content-panel">
            <h2>Registered Patients</h2>

            <button
              type="button"
              className="add-patient-btn"
              onClick={() => {
                setShowPatientForm(!showPatientForm)
                setPatientFormMessage('')
              }}
            >
              {showPatientForm ? 'Close Form' : '+ Add New Patient'}
            </button>

            {showPatientForm && (
              <form onSubmit={handleCreatePatient} className="patient-form">
                <h3>Register New Patient</h3>

                <div>
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter patient's full name"
                    value={patientForm.name}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={patientForm.email}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label>Login Password</label>
                  <input
                    type="password"
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    value={patientForm.password}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, password: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label>Phone</label>
                  <input
                    type="tel"
                    placeholder="03XX-XXXXXXX"
                    value={patientForm.phone}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, phone: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label>CNIC Number</label>
                  <input
                    type="text"
                    value={patientForm.cnic}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, cnic: e.target.value })
                    }
                    placeholder="XXXXX-XXXXXXX-X"
                    maxLength={15}
                  />
                </div>

                <div>
                  <label>Gender</label>
                  <select
                    value={patientForm.gender}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, gender: e.target.value })
                    }
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={patientForm.dateOfBirth}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, dateOfBirth: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label>Blood Group</label>
                  <select
                    value={patientForm.bloodGroup}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, bloodGroup: e.target.value })
                    }
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Address</label>
                  <textarea
                    placeholder="Enter residential address"
                    value={patientForm.address}
                    onChange={(e) =>
                      setPatientForm({ ...patientForm, address: e.target.value })
                    }
                  />
                </div>

                <button type="submit" disabled={patientFormLoading}>
                  {patientFormLoading ? 'Registering...' : 'Register Patient'}
                </button>

                {patientFormMessage && (
                  <p className="login-message">{patientFormMessage}</p>
                )}
              </form>
            )}

            {resetUserId !== null && (
              <form
                onSubmit={handleResetPassword}
                className="content-panel password-reset-form"
              >
                <h3>Reset Patient Password</h3>
                <p>User ID: {resetUserId}</p>

                <label>Enter New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                />

                <button type="submit" disabled={resetPasswordLoading}>
                  {resetPasswordLoading ? 'Resetting...' : 'Confirm Reset'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetUserId(null)
                    setNewPassword('')
                    setResetPasswordMessage('')
                  }}
                >
                  Cancel
                </button>

                {resetPasswordMessage && <p>{resetPasswordMessage}</p>}
              </form>
            )}

            {showEditPatientForm && (
              <form onSubmit={handleUpdatePatient} className="patient-form">
                <h3>Edit Patient Details</h3>

                <div>
                  <label>Patient Name</label>
                  <input
                    type="text"
                    value={editPatientForm.name}
                    onChange={(e) =>
                      setEditPatientForm({ ...editPatientForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label>Email</label>
                  <input
                    type="email"
                    value={editPatientForm.email}
                    onChange={(e) =>
                      setEditPatientForm({ ...editPatientForm, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label>Phone</label>
                  <input
                    type="text"
                    value={editPatientForm.phone}
                    onChange={(e) =>
                      setEditPatientForm({ ...editPatientForm, phone: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label>CNIC Number</label>
                  <input
                    type="text"
                    value={editPatientForm.cnic}
                    onChange={(e) =>
                      setEditPatientForm({ ...editPatientForm, cnic: e.target.value })
                    }
                    placeholder="XXXXX-XXXXXXX-X"
                    maxLength={15}
                  />
                </div>

                <div>
                  <label>Gender</label>
                  <select
                    value={editPatientForm.gender}
                    onChange={(e) =>
                      setEditPatientForm({ ...editPatientForm, gender: e.target.value })
                    }
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={editPatientForm.dateOfBirth}
                    onChange={(e) =>
                      setEditPatientForm({
                        ...editPatientForm,
                        dateOfBirth: e.target.value
                      })
                    }
                  />
                </div>

                <div>
                  <label>Blood Group</label>
                  <select
                    value={editPatientForm.bloodGroup}
                    onChange={(e) =>
                      setEditPatientForm({
                        ...editPatientForm,
                        bloodGroup: e.target.value
                      })
                    }
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label>Address</label>
                  <input
                    type="text"
                    value={editPatientForm.address}
                    onChange={(e) =>
                      setEditPatientForm({ ...editPatientForm, address: e.target.value })
                    }
                  />
                </div>

                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '10px' }}>
                  <button type="submit" disabled={editPatientLoading}>
                    {editPatientLoading ? 'Saving...' : 'Save Changes'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowEditPatientForm(false)
                      setEditPatientId(null)
                      setEditPatientMessage('')
                    }}
                  >
                    Cancel
                  </button>
                </div>

                {editPatientMessage && <p>{editPatientMessage}</p>}
              </form>
            )}

            <div className="patient-search">
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search by patient name, CNIC, email or phone..."
              />
            </div>

            {patientsLoading && <p>Loading patients...</p>}
            {patientsError && <p className="login-message">{patientsError}</p>}

            {!patientsLoading && !patientsError && (
              <>
                <p>Total Patients: {patients.length}</p>

                {patients.length === 0 ? (
                  <p>No patients registered yet.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>CNIC</th>
                          <th>Gender</th>
                          <th>Blood Group</th>
                          <th>Address</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {patients
                          .filter((patient) => {
                            const search = patientSearch.toLowerCase().trim()
                            return (
                              patient.user?.name?.toLowerCase().includes(search) ||
                              patient.user?.email?.toLowerCase().includes(search) ||
                              patient.cnic?.toLowerCase().includes(search) ||
                              patient.phone?.toLowerCase().includes(search)
                            )
                          })
                          .map((patient) => (
                            <tr key={patient.id}>
                              <td>{patient.id}</td>
                              <td>{patient.user?.name}</td>
                              <td>{patient.user?.email}</td>
                              <td>{patient.phone || '-'}</td>
                              <td>{patient.cnic || '-'}</td>
                              <td>{patient.gender || '-'}</td>
                              <td>{patient.bloodGroup || '-'}</td>
                              <td>{patient.address || '-'}</td>
                              <td style={{ whiteSpace: 'nowrap' }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setResetUserId(patient.user.id)
                                    setNewPassword('')
                                    setResetPasswordMessage('')
                                  }}
                                >
                                  Reset Password
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditPatientId(patient.id)
                                    setEditPatientForm({
                                      name: patient.user?.name || '',
                                      email: patient.user?.email || '',
                                      phone: patient.phone || '',
                                      cnic: patient.cnic || '',
                                      gender: patient.gender || '',
                                      dateOfBirth: patient.dateOfBirth
                                        ? new Date(patient.dateOfBirth)
                                            .toISOString()
                                            .slice(0, 10)
                                        : '',
                                      address: patient.address || '',
                                      bloodGroup: patient.bloodGroup || ''
                                    })
                                    setEditPatientMessage('')
                                    setShowEditPatientForm(true)
                                  }}
                                >
                                  Edit Details
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        ) : activePage === 'Doctors' &&
          ['ADMIN', 'PATIENT', 'DOCTOR', 'RECEPTIONIST'].includes(user.role) ? (
          /* Doctors Page */
          <section className="content-panel">
            <h2>Registered Doctors</h2>

            {user.role === 'DOCTOR' && (
              <form
                onSubmit={handleUpdateAvailability}
                className="content-panel appointment-form"
              >
                <h3>Manage My Availability</h3>

                <label>Availability Status</label>
                <select
                  value={availabilityStatus}
                  onChange={(e) => setAvailabilityStatus(e.target.value)}
                  required
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="UNAVAILABLE">Unavailable</option>
                  <option value="ON_LEAVE">On Leave</option>
                </select>

                <label>Reason or Note (Optional)</label>
                <textarea
                  value={availabilityNote}
                  onChange={(e) => setAvailabilityNote(e.target.value)}
                  placeholder="Example: On leave until Monday"
                />

                <button type="submit" disabled={availabilityLoading}>
                  {availabilityLoading ? 'Updating...' : 'Update Availability'}
                </button>

                {availabilityMessage && <p>{availabilityMessage}</p>}
              </form>
            )}

            {user.role === 'PATIENT' && (
              <form
                onSubmit={handleBookAppointment}
                className="content-panel appointment-form"
              >
                <h3>Book an Appointment</h3>

                <label>Select Doctor</label>
                <select
                  value={appointmentForm.doctorId}
                  onChange={(e) =>
                    setAppointmentForm({
                      ...appointmentForm,
                      doctorId: e.target.value
                    })
                  }
                  required
                >
                  <option value="">Choose a doctor</option>
                  {doctors.map((doctor) => (
                    <option
                      key={doctor.id}
                      value={doctor.id}
                      disabled={doctor.availabilityStatus !== 'AVAILABLE'}
                    >
                      {doctor.user?.name} - {doctor.specialization} (
                      {doctor.availabilityStatus || 'AVAILABLE'})
                      {doctor.availabilityNote ? ` - ${doctor.availabilityNote}` : ''}
                    </option>
                  ))}
                </select>

                <label>Appointment Date and Time</label>
                <input
                  type="datetime-local"
                  value={appointmentForm.date}
                  min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                  onChange={(e) =>
                    setAppointmentForm({
                      ...appointmentForm,
                      date: e.target.value
                    })
                  }
                  required
                />

                <label>Reason for Appointment</label>
                <textarea
                  value={appointmentForm.reason}
                  onChange={(e) =>
                    setAppointmentForm({
                      ...appointmentForm,
                      reason: e.target.value
                    })
                  }
                  placeholder="Enter your reason"
                />

                <button type="submit" disabled={bookingLoading}>
                  {bookingLoading ? 'Booking...' : 'Book Appointment'}
                </button>

                {bookingMessage && <p>{bookingMessage}</p>}
              </form>
            )}

            {doctorsLoading && <p>Loading doctors...</p>}
            {doctorsError && <p className="login-message">{doctorsError}</p>}

            {!doctorsLoading && !doctorsError && (
              <>
                <p>Total Doctors: {doctors.length}</p>

                {doctors.length === 0 ? (
                  <p>No doctors registered yet.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Specialization</th>
                          <th>Qualification</th>
                          <th>Experience</th>
                          <th>Status</th>
                          <th>Fee (Rs.)</th>
                        </tr>
                      </thead>

                      <tbody>
                        {doctors.map((doctor) => (
                          <tr key={doctor.id}>
                            <td>{doctor.id}</td>
                            <td>{doctor.user?.name}</td>
                            <td>{doctor.user?.email}</td>
                            <td>{doctor.specialization}</td>
                            <td>{doctor.qualification || '-'}</td>
                            <td>{doctor.experience ?? '-'} years</td>
                            <td>
                              {renderStatusBadge(
                                doctor.availabilityStatus || 'AVAILABLE'
                              )}
                            </td>
                            <td>{doctor.consultationFee}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        ) : activePage === 'Staff' && user.role === 'ADMIN' ? (
          /* Staff Page */
          <section className="content-panel">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px'
              }}
            >
              <h2>Registered Staff Members</h2>

              <button
                onClick={() => {
                  setShowStaffForm(!showStaffForm)
                  setStaffFormMessage('')
                }}
              >
                {showStaffForm ? 'Cancel' : '+ Add Staff'}
              </button>
            </div>

            {showStaffForm && (
              <form onSubmit={handleCreateStaff} className="content-panel staff-form">
                <h3>Register New Staff Member</h3>

                <div className="staff-form-grid">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      placeholder="Enter full name"
                      value={staffForm.name}
                      onChange={(e) =>
                        setStaffForm({ ...staffForm, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      placeholder="Enter email address"
                      value={staffForm.email}
                      onChange={(e) =>
                        setStaffForm({ ...staffForm, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      placeholder="Enter password (minimum 8 characters)"
                      value={staffForm.password}
                      onChange={(e) =>
                        setStaffForm({ ...staffForm, password: e.target.value })
                      }
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Staff Role</label>
                    <select
                      value={staffForm.role}
                      onChange={(e) =>
                        setStaffForm({
                          ...staffForm,
                          role: e.target.value,
                          specialization: '',
                          qualification: '',
                          experience: '',
                          consultationFee: ''
                        })
                      }
                    >
                      <option value="RECEPTIONIST">Receptionist</option>
                      <option value="LAB_STAFF">Lab Staff</option>
                      <option value="DOCTOR">Doctor</option>
                    </select>
                  </div>
                </div>

                {staffForm.role === 'DOCTOR' && (
                  <>
                    <h4>Doctor Information</h4>

                    <div className="staff-form-grid">
                      <div className="form-group">
                        <label>Specialization</label>
                        <input
                          type="text"
                          placeholder="e.g. Cardiologist"
                          value={staffForm.specialization}
                          onChange={(e) =>
                            setStaffForm({
                              ...staffForm,
                              specialization: e.target.value
                            })
                          }
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Qualification</label>
                        <input
                          type="text"
                          placeholder="e.g. MBBS"
                          value={staffForm.qualification}
                          onChange={(e) =>
                            setStaffForm({
                              ...staffForm,
                              qualification: e.target.value
                            })
                          }
                        />
                      </div>

                      <div className="form-group">
                        <label>Experience (Years)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="Enter experience"
                          value={staffForm.experience}
                          onChange={(e) =>
                            setStaffForm({
                              ...staffForm,
                              experience: e.target.value
                            })
                          }
                        />
                      </div>

                      <div className="form-group">
                        <label>Consultation Fee (Rs.)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="Enter consultation fee"
                          value={staffForm.consultationFee}
                          onChange={(e) =>
                            setStaffForm({
                              ...staffForm,
                              consultationFee: e.target.value
                            })
                          }
                        />
                      </div>
                    </div>
                  </>
                )}

                <button type="submit" disabled={staffFormLoading}>
                  {staffFormLoading ? 'Registering...' : 'Register Staff'}
                </button>

                {staffFormMessage && <p>{staffFormMessage}</p>}
              </form>
            )}

            {resetUserId !== null && (
              <form
                onSubmit={handleResetPassword}
                className="content-panel password-reset-form"
              >
                <h3>Reset Staff Password</h3>
                <p>Staff User ID: {resetUserId}</p>

                <label>Enter New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                />

                <button type="submit" disabled={resetPasswordLoading}>
                  {resetPasswordLoading ? 'Resetting...' : 'Confirm Reset'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetUserId(null)
                    setNewPassword('')
                    setResetPasswordMessage('')
                  }}
                >
                  Cancel
                </button>

                {resetPasswordMessage && <p>{resetPasswordMessage}</p>}
              </form>
            )}

            {staffLoading && <p>Loading staff members...</p>}
            {staffError && <p className="login-message">{staffError}</p>}

            {!staffLoading && !staffError && (
              <>
                <p>Total Staff Members: {staff.length}</p>

                {staff.length === 0 ? (
                  <p>No staff members registered yet.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Created At</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {staff.map((member) => (
                          <tr key={member.id}>
                            <td>{member.id}</td>
                            <td>{member.name}</td>
                            <td>{member.email}</td>
                            <td>{member.role}</td>
                            <td>
                              {member.createdAt
                                ? new Date(member.createdAt).toLocaleDateString()
                                : '-'}
                            </td>
                            <td>
                              <button
                                onClick={() => {
                                  setResetUserId(member.id)
                                  setNewPassword('')
                                  setResetPasswordMessage('')
                                }}
                              >
                                Reset Password
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        ) : activePage === 'Medical Records' &&
          ['ADMIN', 'DOCTOR', 'PATIENT'].includes(user.role) ? (
          /* Medical Records Page */
          <section className="content-panel">
            <h2>Medical Records</h2>

            {medicalRecordsLoading && <p>Loading medical records...</p>}

            {user.role === 'DOCTOR' && (
              <div className="form-container">
                <h3>Create Medical Record</h3>

                {medicalRecordFormMessage && <p>{medicalRecordFormMessage}</p>}
                {patientsError && <p>{patientsError}</p>}

                <form onSubmit={handleCreateMedicalRecord}>
                  <label>Select Patient</label>
                  <select
                    value={medicalRecordForm.patientId}
                    onChange={(e) =>
                      setMedicalRecordForm({
                        ...medicalRecordForm,
                        patientId: e.target.value
                      })
                    }
                    required
                  >
                    <option value="">Choose Patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.user?.name} - {patient.user?.email}
                      </option>
                    ))}
                  </select>

                  <label>Symptoms</label>
                  <textarea
                    value={medicalRecordForm.symptoms}
                    onChange={(e) =>
                      setMedicalRecordForm({
                        ...medicalRecordForm,
                        symptoms: e.target.value
                      })
                    }
                    required
                  />

                  <label>Diagnosis</label>
                  <textarea
                    value={medicalRecordForm.diagnosis}
                    onChange={(e) =>
                      setMedicalRecordForm({
                        ...medicalRecordForm,
                        diagnosis: e.target.value
                      })
                    }
                    required
                  />

                  <label>Treatment</label>
                  <textarea
                    value={medicalRecordForm.treatment}
                    onChange={(e) =>
                      setMedicalRecordForm({
                        ...medicalRecordForm,
                        treatment: e.target.value
                      })
                    }
                  />

                  <label>Notes</label>
                  <textarea
                    value={medicalRecordForm.notes}
                    onChange={(e) =>
                      setMedicalRecordForm({
                        ...medicalRecordForm,
                        notes: e.target.value
                      })
                    }
                  />

                  <button type="submit" disabled={medicalRecordFormLoading}>
                    {medicalRecordFormLoading ? 'Saving...' : 'Create Medical Record'}
                  </button>
                </form>
              </div>
            )}

            {medicalRecordsError && (
              <p className="error-message">{medicalRecordsError}</p>
            )}

            {!medicalRecordsLoading && !medicalRecordsError && (
              <>
                <p>Total Records: {medicalRecords.length}</p>

                {medicalRecords.length === 0 ? (
                  <p>No medical records found.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Patient</th>
                          <th>Doctor</th>
                          <th>Symptoms</th>
                          <th>Diagnosis</th>
                          <th>Treatment</th>
                          <th>Notes</th>
                          <th>Status</th>
                          <th>Created At</th>
                        </tr>
                      </thead>

                      <tbody>
                        {medicalRecords.map((record) => (
                          <tr key={record.id}>
                            <td>{record.id}</td>
                            <td>
                              {['DOCTOR', 'ADMIN'].includes(user.role) ? (
                                <button
                                  type="button"
                                  className="link-btn"
                                  onClick={() =>
                                    setSelectedHistoryPatient({
                                      id: record.patientId,
                                      name: record.patient?.user?.name || 'Patient'
                                    })
                                  }
                                >
                                  {record.patient?.user?.name || '-'}
                                </button>
                              ) : (
                                record.patient?.user?.name || '-'
                              )}
                            </td>
                            <td>{record.doctor?.user?.name || '-'}</td>
                            <td>{record.symptoms || '-'}</td>
                            <td>{record.diagnosis || '-'}</td>
                            <td>{record.treatment || '-'}</td>
                            <td>{record.notes || '-'}</td>
                            <td>
                              {record.isReleased ? (
                                renderStatusBadge('RELEASED')
                              ) : (
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                  {renderStatusBadge('PENDING')}
                                  {user.role === 'DOCTOR' && (
                                    <button
                                      onClick={() => handleReleaseMedicalRecord(record.id)}
                                    >
                                      Release
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                            <td>{new Date(record.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        ) : activePage === 'Prescriptions' &&
          ['ADMIN', 'DOCTOR', 'PATIENT'].includes(user.role) ? (
          /* Prescriptions Page */
          <section className="content-panel prescriptions-page">
            <h2>Prescriptions</h2>

            {prescriptionsLoading && <p>Loading prescriptions...</p>}
            {prescriptionsError && (
              <p className="error-message">{prescriptionsError}</p>
            )}

            {user.role === 'DOCTOR' && (
              <div className="form-container">
                <h3>Create Multi-Medicine Prescription</h3>

                <form onSubmit={handleCreatePrescription} className="multi-rx-form">
                  <div className="rx-patient-row">
                    <label>Select Patient</label>
                    <select
                      value={prescriptionPatientId}
                      onChange={(e) => setPrescriptionPatientId(e.target.value)}
                      required
                    >
                      <option value="">Choose Patient</option>
                      {patients.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.user?.name} — ID: {patient.id}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="medicines-section">
                    <div className="medicines-header">
                      <h4>Prescribed Medicines ({medicinesList.length})</h4>
                      <button
                        type="button"
                        className="add-med-btn"
                        onClick={handleAddMedicineRow}
                      >
                        + Add Another Medicine
                      </button>
                    </div>

                    {medicinesList.map((med, index) => (
                      <div key={index} className="medicine-row-card">
                        <div className="medicine-row-top">
                          <span>Medicine #{index + 1}</span>
                          {medicinesList.length > 1 && (
                            <button
                              type="button"
                              className="remove-med-btn"
                              onClick={() => handleRemoveMedicineRow(index)}
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="medicine-fields-grid">
                          <input
                            type="text"
                            placeholder="Medicine Name (e.g. Panadol 500mg)"
                            value={med.medicineName}
                            onChange={(e) =>
                              handleMedicineChange(index, 'medicineName', e.target.value)
                            }
                            required
                          />
                          <input
                            type="text"
                            placeholder="Dosage (e.g. 1 Tablet)"
                            value={med.dosage}
                            onChange={(e) =>
                              handleMedicineChange(index, 'dosage', e.target.value)
                            }
                            required
                          />
                          <input
                            type="text"
                            placeholder="Frequency (e.g. Twice a day)"
                            value={med.frequency}
                            onChange={(e) =>
                              handleMedicineChange(index, 'frequency', e.target.value)
                            }
                            required
                          />
                          <input
                            type="text"
                            placeholder="Duration (e.g. 5 Days)"
                            value={med.duration}
                            onChange={(e) =>
                              handleMedicineChange(index, 'duration', e.target.value)
                            }
                            required
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rx-instructions-row">
                    <label>Doctor Instructions</label>
                    <textarea
                      value={prescriptionInstructions}
                      onChange={(e) => setPrescriptionInstructions(e.target.value)}
                      placeholder="Additional dietary or dosage instructions (optional)"
                    />
                  </div>

                  <button type="submit" disabled={prescriptionFormLoading}>
                    {prescriptionFormLoading ? 'Creating...' : 'Create Prescription'}
                  </button>

                  {prescriptionFormMessage && <p>{prescriptionFormMessage}</p>}
                </form>
              </div>
            )}

            <h3>Prescription Records</h3>

            {!prescriptionsLoading && prescriptions.length === 0 && (
              <p>No prescriptions found.</p>
            )}

            {prescriptions.length > 0 && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Medicines</th>
                      <th>Dosage</th>
                      <th>Frequency</th>
                      <th>Duration</th>
                      <th>Instructions</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {prescriptions.map((prescription) => {
                      const items = parsePrescriptionItems(prescription)
                      return (
                        <tr key={prescription.id}>
                          <td>{prescription.id}</td>
                          <td>
                            {['DOCTOR', 'ADMIN'].includes(user.role) ? (
                              <button
                                type="button"
                                className="link-btn"
                                onClick={() =>
                                  setSelectedHistoryPatient({
                                    id: prescription.patientId,
                                    name: prescription.patient?.user?.name || 'Patient'
                                  })
                                }
                              >
                                {prescription.patient?.user?.name || '-'}
                              </button>
                            ) : (
                              prescription.patient?.user?.name || '-'
                            )}
                          </td>
                          <td>{prescription.doctor?.user?.name || '-'}</td>
                          <td>
                            {items.map((m, i) => (
                              <div key={i}>
                                <strong>{i + 1}.</strong> {m.medicineName}
                              </div>
                            ))}
                          </td>
                          <td>
                            {items.map((m, i) => (
                              <div key={i}>{m.dosage}</div>
                            ))}
                          </td>
                          <td>
                            {items.map((m, i) => (
                              <div key={i}>{m.frequency}</div>
                            ))}
                          </td>
                          <td>
                            {items.map((m, i) => (
                              <div key={i}>{m.duration}</div>
                            ))}
                          </td>
                          <td>{prescription.instructions || '-'}</td>
                          <td>
                            {new Date(prescription.createdAt).toLocaleDateString()}
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleDownloadPrescriptionPDF(prescription)}
                            >
                              Download PDF
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activePage === 'Laboratory' &&
          ['ADMIN', 'DOCTOR', 'LAB_STAFF', 'PATIENT', 'RECEPTIONIST'].includes(user.role) ? (
          /* Laboratory Page */
          <section className="content-panel">
            <h2>Laboratory Management</h2>

            {labTestsLoading && <p>Loading laboratory tests...</p>}
            {labTestsError && <p className="error-message">{labTestsError}</p>}

            {user.role === 'DOCTOR' && (
              <div className="form-container">
                <h3>Request Laboratory Test</h3>

                <form onSubmit={handleCreateLabTest}>
                  <label>Select Patient</label>
                  <select
                    value={labForm.patientId}
                    onChange={(e) =>
                      setLabForm({ ...labForm, patientId: e.target.value })
                    }
                    required
                  >
                    <option value="">Choose Patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.user?.name} — ID: {patient.id}
                      </option>
                    ))}
                  </select>

                  <label>Test Name</label>
                  <input
                    type="text"
                    placeholder="Test Name (e.g. Complete Blood Count / CBC)"
                    value={labForm.testName}
                    onChange={(e) =>
                      setLabForm({ ...labForm, testName: e.target.value })
                    }
                    required
                  />

                  <label>Description</label>
                  <textarea
                    placeholder="Clinical notes or instructions (Optional)"
                    value={labForm.description}
                    onChange={(e) =>
                      setLabForm({ ...labForm, description: e.target.value })
                    }
                  />

                  <button type="submit" disabled={labFormLoading}>
                    {labFormLoading ? 'Submitting...' : 'Request Test'}
                  </button>
                </form>

                {labFormMessage && <p>{labFormMessage}</p>}
              </div>
            )}

            <h3>Laboratory Test Records</h3>

            {/* Search & Status Filter Bar */}
            <div className="filter-toolbar">
              <input
                type="text"
                placeholder="Search by patient or test name..."
                value={labSearch}
                onChange={(e) => setLabSearch(e.target.value)}
              />
              <div className="filter-pills">
                {['ALL', 'PENDING', 'COMPLETED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`pill-btn ${labStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setLabStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {!labTestsLoading && labTests.length === 0 ? (
              <p>No laboratory tests found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Test Name</th>
                      <th>Description</th>
                      <th>Result</th>
                      <th>Status</th>
                      <th>Report</th>
                      {user.role === 'LAB_STAFF' && <th>Update Result</th>}
                    </tr>
                  </thead>

                  <tbody>
                    {labTests
                      .filter((test) => {
                        const matchesStatus =
                          labStatusFilter === 'ALL' || test.status === labStatusFilter
                        const q = labSearch.toLowerCase().trim()
                        const matchesSearch =
                          !q ||
                          test.testName?.toLowerCase().includes(q) ||
                          test.patient?.user?.name?.toLowerCase().includes(q)
                        return matchesStatus && matchesSearch
                      })
                      .map((test) => (
                        <tr key={test.id}>
                          <td>{test.id}</td>
                          <td>{test.patient?.user?.name || 'N/A'}</td>
                          <td>{test.doctor?.user?.name || 'N/A'}</td>
                          <td>{test.testName}</td>
                          <td>{test.description || 'N/A'}</td>
                          <td>{test.result || 'Pending'}</td>
                          <td>{renderStatusBadge(test.status)}</td>
                          <td>
                            {test.status === 'COMPLETED' ? (
                              <button
                                type="button"
                                onClick={() => handleDownloadLabReportPDF(test)}
                              >
                                Download Report
                              </button>
                            ) : (
                              'In Progress'
                            )}
                          </td>

                          {user.role === 'LAB_STAFF' && (
                            <td>
                              {test.status !== 'COMPLETED' ? (
                                <>
                                  <textarea
                                    placeholder="Enter test result"
                                    value={labResultForm[test.id] || ''}
                                    onChange={(e) =>
                                      setLabResultForm({
                                        ...labResultForm,
                                        [test.id]: e.target.value
                                      })
                                    }
                                  />

                                  <button
                                    type="button"
                                    onClick={() => handleUpdateLabResult(test.id)}
                                  >
                                    Save Result
                                  </button>
                                </>
                              ) : (
                                'Completed'
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activePage === 'Billing' &&
          ['ADMIN', 'RECEPTIONIST', 'PATIENT'].includes(user.role) ? (
          /* Billing Page */
          <section className="content-panel">
            <h2>Billing Management</h2>

            {billsLoading && <p>Loading bills...</p>}
            {billsError && <p className="error-message">{billsError}</p>}
            {paymentMessage && <p className="login-message">{paymentMessage}</p>}

            {['ADMIN', 'RECEPTIONIST'].includes(user.role) && (
              <div className="form-container">
                <h3>Create New Bill</h3>

                <form onSubmit={handleCreateBill} className="billing-form">
                  <select
                    value={billForm.billType}
                    onChange={(e) =>
                      setBillForm({
                        ...billForm,
                        billType: e.target.value,
                        appointmentId: '',
                        labTestId: '',
                        description: '',
                        totalAmount: ''
                      })
                    }
                  >
                    <option value="CONSULTATION">Consultation Bill</option>
                    <option value="LAB">Laboratory Bill</option>
                  </select>

                  <select
                    value={billForm.patientId}
                    onChange={(e) => {
                      setBillForm({
                        ...billForm,
                        patientId: e.target.value,
                        appointmentId: '',
                        labTestId: '',
                        description: '',
                        totalAmount: ''
                      })
                    }}
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.user?.name} — ID: {patient.id} — {patient.user?.email}
                      </option>
                    ))}
                  </select>

                  {billForm.billType === 'CONSULTATION' && (
                    <select
                      value={billForm.appointmentId}
                      onChange={(e) => {
                        const selectedAppointment = appointments.find(
                          (appointment) => appointment.id === Number(e.target.value)
                        )

                        setBillForm({
                          ...billForm,
                          appointmentId: e.target.value,
                          description: selectedAppointment
                            ? `Consultation with Dr. ${selectedAppointment.doctor?.user?.name}`
                            : '',
                          totalAmount: selectedAppointment
                            ? String(selectedAppointment.doctor?.consultationFee || 0)
                            : ''
                        })
                      }}
                      required
                    >
                      <option value="">Select Appointment</option>
                      {appointments
                        .filter(
                          (appointment) =>
                            appointment.patientId === Number(billForm.patientId) &&
                            appointment.status !== 'CANCELLED'
                        )
                        .map((appointment) => (
                          <option key={appointment.id} value={appointment.id}>
                            Appointment #{appointment.id} — Dr.{' '}
                            {appointment.doctor?.user?.name} — Rs.{' '}
                            {appointment.doctor?.consultationFee}
                          </option>
                        ))}
                    </select>
                  )}

                  {billForm.billType === 'LAB' && (
                    <select
                      value={billForm.labTestId}
                      onChange={(e) => {
                        const selectedTest = labTests.find(
                          (test) => test.id === Number(e.target.value)
                        )
                        setBillForm({
                          ...billForm,
                          labTestId: e.target.value,
                          description: selectedTest
                            ? `Laboratory Test: ${selectedTest.testName}`
                            : ''
                        })
                      }}
                      required
                    >
                      <option value="">Select Laboratory Test</option>
                      {labTests
                        .filter(
                          (test) =>
                            !billForm.patientId ||
                            test.patientId === Number(billForm.patientId)
                        )
                        .map((test) => (
                          <option key={test.id} value={test.id}>
                            Lab Test #{test.id} — {test.testName} ({test.status})
                          </option>
                        ))}
                    </select>
                  )}

                  <input
                    type="text"
                    placeholder="Bill Description (e.g. Blood Test / Consultation)"
                    value={billForm.description}
                    onChange={(e) =>
                      setBillForm({ ...billForm, description: e.target.value })
                    }
                    required
                  />

                  {billForm.billType === 'CONSULTATION' ? (
                    <input
                      type="number"
                      placeholder="Consultation Fee (Rs.)"
                      value={billForm.totalAmount}
                      readOnly
                      required
                    />
                  ) : (
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="Laboratory Bill Amount (Rs.)"
                      value={billForm.totalAmount}
                      onChange={(e) =>
                        setBillForm({ ...billForm, totalAmount: e.target.value })
                      }
                      required
                    />
                  )}

                  <button type="submit" disabled={billFormLoading}>
                    {billFormLoading ? 'Creating...' : 'Create Bill'}
                  </button>
                </form>

                {billFormMessage && <p>{billFormMessage}</p>}
              </div>
            )}

            <h3>Bill Records</h3>

            {/* Billing Search & Status Filter */}
            <div className="filter-toolbar">
              <input
                type="text"
                placeholder="Search by Bill No. or Patient Name..."
                value={billSearch}
                onChange={(e) => setBillSearch(e.target.value)}
              />
              <div className="filter-pills">
                {['ALL', 'PENDING', 'PARTIAL', 'PAID'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`pill-btn ${billStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setBillStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {!billsLoading && bills.length === 0 ? (
              <p>No bills found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Bill No.</th>
                      <th>Patient</th>
                      <th>Description</th>
                      <th>Total (Rs.)</th>
                      <th>Paid (Rs.)</th>
                      <th>Remaining (Rs.)</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Payment History</th>
                      <th>Print Invoice</th>
                      {['ADMIN', 'RECEPTIONIST'].includes(user.role) && (
                        <th>Record Payment</th>
                      )}
                    </tr>
                  </thead>

                  <tbody>
                    {bills
                      .filter((bill) => {
                        const matchesStatus =
                          billStatusFilter === 'ALL' || bill.status === billStatusFilter
                        const q = billSearch.toLowerCase().trim()
                        const matchesSearch =
                          !q ||
                          bill.billNumber?.toLowerCase().includes(q) ||
                          bill.patient?.user?.name?.toLowerCase().includes(q)
                        return matchesStatus && matchesSearch
                      })
                      .map((bill) => {
                        const remaining =
                          Number(bill.totalAmount) - Number(bill.paidAmount)

                        const paymentForm = paymentForms[bill.id] || {
                          amount: '',
                          paymentMethod: 'CASH',
                          transactionReference: ''
                        }

                        return (
                          <tr key={bill.id}>
                            <td>{bill.billNumber}</td>
                            <td>{bill.patient?.user?.name || 'N/A'}</td>
                            <td>{bill.description}</td>
                            <td>{Number(bill.totalAmount).toFixed(2)}</td>
                            <td>{Number(bill.paidAmount).toFixed(2)}</td>
                            <td>{remaining.toFixed(2)}</td>
                            <td>{renderStatusBadge(bill.status)}</td>
                            <td>{new Date(bill.createdAt).toLocaleDateString()}</td>
                            <td>
                              {bill.payments && bill.payments.length > 0 ? (
                                bill.payments.map((payment) => (
                                  <div
                                    key={payment.id}
                                    style={{
                                      borderBottom: '1px solid #ddd',
                                      padding: '6px'
                                    }}
                                  >
                                    <strong>
                                      Rs. {Number(payment.amount).toFixed(2)}
                                    </strong>
                                    <br />
                                    Method: {payment.paymentMethod}
                                    <br />
                                    Date: {new Date(payment.createdAt).toLocaleString()}
                                    <br />
                                    Received By: {payment.receivedBy?.name || 'N/A'}
                                    {payment.transactionReference && (
                                      <>
                                        <br />
                                        Reference: {payment.transactionReference}
                                      </>
                                    )}
                                  </div>
                                ))
                              ) : (
                                'No payments'
                              )}
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => handlePrintInvoice(bill)}
                              >
                                Print Invoice
                              </button>
                            </td>

                            {['ADMIN', 'RECEPTIONIST'].includes(user.role) && (
                              <td>
                                {bill.status !== 'PAID' ? (
                                  <div className="payment-form">
                                    <input
                                      type="number"
                                      step="0.01"
                                      min="0.01"
                                      max={remaining}
                                      placeholder={`Amount (Max: ${remaining.toFixed(2)})`}
                                      value={paymentForm.amount}
                                      onChange={(e) =>
                                        setPaymentForms({
                                          ...paymentForms,
                                          [bill.id]: {
                                            ...paymentForm,
                                            amount: e.target.value
                                          }
                                        })
                                      }
                                      required
                                    />

                                    <select
                                      value={paymentForm.paymentMethod}
                                      onChange={(e) =>
                                        setPaymentForms({
                                          ...paymentForms,
                                          [bill.id]: {
                                            ...paymentForm,
                                            paymentMethod: e.target.value
                                          }
                                        })
                                      }
                                    >
                                      <option value="CASH">Cash</option>
                                      <option value="CARD">Card</option>
                                      <option value="BANK_TRANSFER">
                                        Bank Transfer
                                      </option>
                                      <option value="ONLINE">Online</option>
                                    </select>

                                    <input
                                      type="text"
                                      placeholder="Transaction Reference (Optional)"
                                      value={paymentForm.transactionReference}
                                      onChange={(e) =>
                                        setPaymentForms({
                                          ...paymentForms,
                                          [bill.id]: {
                                            ...paymentForm,
                                            transactionReference: e.target.value
                                          }
                                        })
                                      }
                                    />

                                    <button
                                      type="button"
                                      onClick={() => handleRecordPayment(bill.id)}
                                    >
                                      Record Payment
                                    </button>
                                  </div>
                                ) : (
                                  'Fully Paid'
                                )}
                              </td>
                            )}
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : activePage === 'Reports' &&
          ['ADMIN', 'RECEPTIONIST'].includes(user.role) ? (
          /* Reports Page */
          <section className="content-panel">
            <div className="report-header-bar">
              <div>
                <h2>Hospital Reports & Analytics</h2>
                <p>Overview of MediCore Hospital activities and exportable records.</p>
              </div>
              <button
                type="button"
                className="export-csv-btn"
                onClick={() =>
                  exportToCSV(
                    'MediCore_Financial_Report',
                    ['Bill No', 'Patient', 'Description', 'Total', 'Paid', 'Status', 'Date'],
                    bills.map((b) => [
                      b.billNumber,
                      b.patient?.user?.name || 'N/A',
                      b.description,
                      b.totalAmount,
                      b.paidAmount,
                      b.status,
                      new Date(b.createdAt).toLocaleDateString()
                    ])
                  )
                }
              >
                ⬇ Export Financial CSV
              </button>
            </div>

            <div className="dashboard-cards">
              <div className="dashboard-card">
                <h3>Total Patients</h3>
                <h2>{stats?.patients ?? patients.length}</h2>
              </div>

              <div className="dashboard-card">
                <h3>Total Doctors</h3>
                <h2>{stats?.doctors ?? doctors.length}</h2>
              </div>

              <div className="dashboard-card">
                <h3>Total Appointments</h3>
                <h2>{appointments.length}</h2>
              </div>

              <div className="dashboard-card">
                <h3>Total Bills</h3>
                <h2>{bills.length}</h2>
              </div>

              <div className="dashboard-card">
                <h3>Total Billed Amount</h3>
                <h2>
                  Rs.{' '}
                  {bills
                    .reduce(
                      (total, bill) => total + Number(bill.totalAmount || 0),
                      0
                    )
                    .toFixed(2)}
                </h2>
              </div>

              <div className="dashboard-card">
                <h3>Total Received</h3>
                <h2>
                  Rs.{' '}
                  {bills
                    .reduce(
                      (total, bill) => total + Number(bill.paidAmount || 0),
                      0
                    )
                    .toFixed(2)}
                </h2>
              </div>
            </div>

            {/* Patient Registration Report */}
            <div className="report-section-header">
              <h3>Patient Registration Report</h3>
              <button
                type="button"
                className="export-csv-btn"
                onClick={() =>
                  exportToCSV(
                    'MediCore_Patients_Report',
                    ['Patient ID', 'Name', 'Email', 'Phone', 'CNIC', 'Blood Group'],
                    patients.map((p) => [
                      p.id,
                      p.user?.name || 'N/A',
                      p.user?.email || 'N/A',
                      p.phone || '-',
                      p.cnic || '-',
                      p.bloodGroup || '-'
                    ])
                  )
                }
              >
                ⬇ Export Patients CSV
              </button>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Patient Name</th>
                    <th>Email Address</th>
                    <th>Phone</th>
                    <th>Blood Group</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.length > 0 ? (
                    patients.map((patient) => (
                      <tr key={patient.id}>
                        <td>{patient.id}</td>
                        <td>{patient.user?.name || 'N/A'}</td>
                        <td>{patient.user?.email || 'N/A'}</td>
                        <td>{patient.phone || '-'}</td>
                        <td>{patient.bloodGroup || '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5">No patients found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Doctor Report */}
            <div className="report-section-header">
              <h3>Doctor Registration Report</h3>
              <button
                type="button"
                className="export-csv-btn"
                onClick={() =>
                  exportToCSV(
                    'MediCore_Doctors_Report',
                    ['Doctor ID', 'Name', 'Email', 'Specialization', 'Qualification', 'Experience', 'Fee'],
                    doctors.map((d) => [
                      d.id,
                      d.user?.name || 'N/A',
                      d.user?.email || 'N/A',
                      d.specialization || '-',
                      d.qualification || '-',
                      d.experience ?? '-',
                      d.consultationFee ?? '-'
                    ])
                  )
                }
              >
                ⬇ Export Doctors CSV
              </button>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Doctor ID</th>
                    <th>Doctor Name</th>
                    <th>Email</th>
                    <th>Specialization</th>
                    <th>Qualification</th>
                    <th>Experience</th>
                    <th>Consultation Fee (Rs.)</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.length > 0 ? (
                    doctors.map((doctor) => (
                      <tr key={doctor.id}>
                        <td>{doctor.id}</td>
                        <td>{doctor.user?.name || 'N/A'}</td>
                        <td>{doctor.user?.email || 'N/A'}</td>
                        <td>{doctor.specialization || '-'}</td>
                        <td>{doctor.qualification || '-'}</td>
                        <td>{doctor.experience ?? '-'} years</td>
                        <td>{doctor.consultationFee ?? '-'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7">No doctors found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ) : activePage === 'Appointments' &&
          ['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'].includes(user.role) ? (
          /* Appointments Page */
          <section className="content-panel">
            <h2>{user.role === 'DOCTOR' ? 'My Appointments' : 'All Appointments'}</h2>

            {['RECEPTIONIST', 'ADMIN'].includes(user.role) && (
              <div className="form-container">
                <h3>Book Walk-In Appointment</h3>
                <form onSubmit={handleBookWalkInAppointment} className="billing-form">
                  <select
                    value={walkInForm.patientId}
                    onChange={(e) =>
                      setWalkInForm({ ...walkInForm, patientId: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.user?.name} — ID: {patient.id}
                      </option>
                    ))}
                  </select>

                  <select
                    value={walkInForm.doctorId}
                    onChange={(e) =>
                      setWalkInForm({ ...walkInForm, doctorId: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map((doctor) => (
                      <option
                        key={doctor.id}
                        value={doctor.id}
                        disabled={doctor.availabilityStatus !== 'AVAILABLE'}
                      >
                        {doctor.user?.name} — {doctor.specialization} (
                        {doctor.availabilityStatus || 'AVAILABLE'})
                      </option>
                    ))}
                  </select>

                  <input
                    type="datetime-local"
                    value={walkInForm.date}
                    min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                    onChange={(e) =>
                      setWalkInForm({ ...walkInForm, date: e.target.value })
                    }
                    required
                  />

                  <input
                    type="text"
                    placeholder="Reason for Visit"
                    value={walkInForm.reason}
                    onChange={(e) =>
                      setWalkInForm({ ...walkInForm, reason: e.target.value })
                    }
                  />

                  <button type="submit" disabled={walkInLoading}>
                    {walkInLoading ? 'Booking...' : 'Book Appointment'}
                  </button>
                </form>

                {walkInMessage && <p>{walkInMessage}</p>}
              </div>
            )}

            {/* Appointments Search & Status Filter */}
            <div className="filter-toolbar">
              <input
                type="text"
                placeholder="Search by Patient or Doctor name..."
                value={appointmentSearch}
                onChange={(e) => setAppointmentSearch(e.target.value)}
              />
              <div className="filter-pills">
                {['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`pill-btn ${appointmentStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setAppointmentStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {appointmentsLoading && <p>Loading appointments...</p>}
            {appointmentsError && (
              <p className="login-message">{appointmentsError}</p>
            )}

            {!appointmentsLoading && !appointmentsError && (
              <>
                <p>Total Appointments: {appointments.length}</p>

                {appointments.length === 0 ? (
                  <p>No appointments found.</p>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Patient</th>
                          <th>Doctor</th>
                          <th>Date</th>
                          <th>Reason</th>
                          <th>Status</th>
                          <th>Update Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {appointments
                          .filter((appointment) => {
                            const matchesStatus =
                              appointmentStatusFilter === 'ALL' ||
                              appointment.status === appointmentStatusFilter
                            const q = appointmentSearch.toLowerCase().trim()
                            const matchesSearch =
                              !q ||
                              appointment.patient?.user?.name
                                ?.toLowerCase()
                                .includes(q) ||
                              appointment.doctor?.user?.name?.toLowerCase().includes(q)
                            return matchesStatus && matchesSearch
                          })
                          .map((appointment) => (
                            <tr key={appointment.id}>
                              <td>{appointment.id}</td>
                              <td>
                                {['DOCTOR', 'ADMIN'].includes(user.role) ? (
                                  <button
                                    type="button"
                                    className="link-btn"
                                    onClick={() =>
                                      setSelectedHistoryPatient({
                                        id: appointment.patientId,
                                        name:
                                          appointment.patient?.user?.name || 'Patient'
                                      })
                                    }
                                  >
                                    {appointment.patient?.user?.name || '-'}
                                  </button>
                                ) : (
                                  appointment.patient?.user?.name || '-'
                                )}
                              </td>
                              <td>{appointment.doctor?.user?.name || '-'}</td>
                              <td>{new Date(appointment.date).toLocaleString()}</td>
                              <td>{appointment.reason || '-'}</td>
                              <td>{renderStatusBadge(appointment.status)}</td>
                              <td>
                                <select
                                  value={appointment.status}
                                  onChange={(e) =>
                                    handleUpdateAppointmentStatus(
                                      appointment.id,
                                      e.target.value
                                    )
                                  }
                                  disabled={
                                    appointment.status === 'CANCELLED' ||
                                    appointment.status === 'COMPLETED'
                                  }
                                >
                                  <option value="PENDING">Pending</option>
                                  <option value="CONFIRMED">Confirmed</option>
                                  <option value="COMPLETED">Completed</option>
                                  <option value="CANCELLED">Cancelled</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </section>
        ) : (
          /* Fallback Page */
          <section className="content-panel">
            <h2>{activePage}</h2>
            <p>
              You do not have permission to view this section or it is under development.
            </p>
          </section>
        )}
      </main>
    </div>
  )
}

export default App