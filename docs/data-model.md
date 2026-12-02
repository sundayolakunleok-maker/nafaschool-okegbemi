# \# NafaSchool Database Data Model

#

# \## 1. Project Overview

#

# NafaSchool is a school fee management system for Complexe Scolaire Les Palmiers in Pikine, Senegal. It manages pupil information, guardian details, school fee schedules and payment records.

#

# The database uses PostgreSQL to store financial records centrally.

#

# \## 2. Database Entities

#

# \### A. Guardian

#

# Stores parent or guardian details.

#

# | Field | Data Type | Description |

# |---|---|---|

# | id | INTEGER | Primary key |

# | name | TEXT | Guardian's full name |

# | phone | TEXT | Guardian's phone number |

#

# \### B. Pupil

#

# Stores pupil information and links each pupil to a guardian.

#

# | Field | Data Type | Description |

# |---|---|---|

# | id | INTEGER | Primary key |

# | name | TEXT | Pupil's full name |

# | class | TEXT | Pupil's class |

# | guardian\_id | INTEGER | Foreign key referencing Guardian(id) |

#

# \### C. FeeSchedule

#

# Stores the approved school fee and installment limit for each academic term.

#

# | Field | Data Type | Description |

# |---|---|---|

# | id | INTEGER | Primary key |

# | term | TEXT | Academic term |

# | amount | INTEGER | Total fee amount in XOF |

# | installments\_allowed | INTEGER | Maximum number of installments |

#

# \*\*Project fee configuration:\*\*

# \- Fee amount: 90,000 XOF.

# \- Maximum installments: 3.

#

# \### D. Payment

#

# Stores individual payments made towards a pupil's fee schedule.

#

# | Field | Data Type | Description |

# |---|---|---|

# | id | INTEGER | Primary key |

# | pupil\_id | INTEGER | Foreign key referencing Pupil(id) |

# | fee\_schedule\_id | INTEGER | Foreign key referencing FeeSchedule(id) |

# | amount | INTEGER | Amount paid in XOF |

# | method | TEXT | Payment method |

# | request\_id | TEXT | Unique client request identifier used for idempotency |

# | recorded\_at | TIMESTAMPTZ | Date and time the payment was recorded |

#

# Each payment is linked to both a pupil and a fee schedule. This ensures that payments are recorded against the correct fee obligation.

#

# \## 3. Relationships

#

# \- One guardian can be associated with many pupils.

# \- Each pupil belongs to one guardian.

# \- One pupil can have many payment records.

# \- Each payment belongs to one pupil.

# \- One fee schedule can have many payment records.

# \- Each payment references one fee schedule.

# \- The pupil and fee schedule together identify the fee obligation against which a payment is recorded.

#

# \## 4. Data Integrity Rules

#

# \- Every pupil must reference a valid guardian.

# \- Every payment must reference an existing pupil.

# \- Every payment must reference an existing fee schedule.

# \- Payment amounts must be positive.

# \- Each payment request ID must be unique to prevent duplicate payment records.

# \- Fee amounts and installment limits are stored in the FeeSchedule table.

# \- Outstanding balances and installments used are calculated by the server, not stored as permanent pupil fields.

# \- Database constraints protect relationships and required fields.

# \- The payment-to-fee-schedule relationship is enforced through the `fee\_schedule\_id` foreign key.

#

# \## 5. Server-Side Calculations

#

# The backend calculates:

#

# \- Total fees due.

# \- Total payments received for a pupil and fee schedule.

# \- Number of installments used.

# \- Outstanding balance.

#

# Calculations use central PostgreSQL records rather than figures supplied by the browser.

#

# \## 6. Database Technology

#

# \- Database: PostgreSQL

# \- Hosting: Neon PostgreSQL

# \- Application: NafaSchool

# \- Currency: West African CFA franc (XOF)

#

# This data model supports payment tracking against individual fee schedules, balance calculations and future reporting.