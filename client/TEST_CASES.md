# Restaurant Recommendation System - System Test Cases

## Test Environment Setup
- **Browser**: Chrome, Firefox, Safari, Edge
- **Device Types**: Desktop, Tablet, Mobile
- **Screen Resolutions**: 1920x1080, 1366x768, 768x1024, 375x667
- **Network Conditions**: Fast 3G, Slow 3G, Offline

---

## 1. Authentication System Test Cases

### 1.1 User Registration

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_AUTH_001 | Valid User Registration | 1. Navigate to /auth/register<br>2. Fill valid email, password, firstName, lastName<br>3. Click "Sign Up" | User account created, redirected to home page, success message shown | High | ❌ |
| TC_AUTH_002 | Registration with Invalid Email | 1. Navigate to /auth/register<br>2. Enter invalid email format<br>3. Fill other valid fields<br>4. Click "Sign Up" | Error message displayed, form not submitted | High | ❌ |
| TC_AUTH_003 | Registration with Weak Password | 1. Navigate to /auth/register<br>2. Enter password < 6 characters<br>3. Fill other valid fields<br>4. Click "Sign Up" | Error message displayed, password validation shown | High | ❌ |
| TC_AUTH_004 | Registration with Existing Email | 1. Navigate to /auth/register<br>2. Enter existing email<br>3. Fill other valid fields<br>4. Click "Sign Up" | Error message: "Email already exists" | High | ❌ |
| TC_AUTH_005 | Registration Form Validation | 1. Navigate to /auth/register<br>2. Leave required fields empty<br>3. Click "Sign Up" | Form validation errors displayed for empty fields | Medium | ❌ |
| TC_AUTH_006 | Switch to Login from Register | 1. Navigate to /auth/register<br>2. Click "Sign in to your existing account" | Redirected to /auth/login page | Low | ❌ |

### 1.2 User Login

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_AUTH_007 | Valid User Login | 1. Navigate to /auth/login<br>2. Enter valid email and password<br>3. Click "Sign In" | User logged in, redirected to home page, navbar shows user info | High | ❌ |
| TC_AUTH_008 | Login with Invalid Credentials | 1. Navigate to /auth/login<br>2. Enter invalid email/password<br>3. Click "Sign In" | Error message: "Invalid credentials" | High | ❌ |
| TC_AUTH_009 | Login with Empty Fields | 1. Navigate to /auth/login<br>2. Leave email/password empty<br>3. Click "Sign In" | Form validation errors displayed | Medium | ❌ |
| TC_AUTH_010 | Password Visibility Toggle | 1. Navigate to /auth/login<br>2. Enter password<br>3. Click eye icon | Password visibility toggles between hidden/visible | Low | ❌ |
| TC_AUTH_011 | Switch to Register from Login | 1. Navigate to /auth/login<br>2. Click "create a new account" | Redirected to /auth/register page | Low | ❌ |
| TC_AUTH_012 | Remember Login State | 1. Login successfully<br>2. Refresh page<br>3. Close and reopen browser | User remains logged in, auth state persisted | High | ❌ |

### 1.3 User Logout

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_AUTH_013 | User Logout | 1. Login as valid user<br>2. Click "Logout" button in navbar | User logged out, redirected to home page, auth state cleared | High | ❌ |
| TC_AUTH_014 | Logout State Persistence | 1. Logout successfully<br>2. Refresh page<br>3. Try to access protected routes | User remains logged out, redirected to login | High | ❌ |

---

## 2. Navigation and Layout Test Cases

### 2.1 Navigation Bar

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_NAV_001 | Navbar Logo Click | 1. Click on "Restaurant Finder" logo | Redirected to home page | Medium | ❌ |
| TC_NAV_002 | Navigation Links (Guest) | 1. View navbar as guest user | Shows: Home, Restaurants, Sign In, Sign Up | Medium | ❌ |
| TC_NAV_003 | Navigation Links (Authenticated) | 1. Login as user<br>2. View navbar | Shows: Home, Restaurants, My Bookings, User name, Logout | Medium | ❌ |
| TC_NAV_004 | Navigation Links (Admin) | 1. Login as admin user<br>2. View navbar | Shows: Home, Restaurants, My Bookings, Admin, User name, Logout | Medium | ❌ |
| TC_NAV_005 | Mobile Menu Toggle | 1. Resize browser to mobile width<br>2. Click hamburger menu | Mobile menu opens with navigation options | Medium | ❌ |
| TC_NAV_006 | Mobile Menu Close | 1. Open mobile menu<br>2. Click X button | Mobile menu closes | Low | ❌ |

### 2.2 Responsive Design

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_RESP_001 | Desktop Layout | 1. View on 1920x1080 screen | Full layout with sidebar, proper spacing | High | ❌ |
| TC_RESP_002 | Tablet Layout | 1. View on 768x1024 screen | Responsive layout, readable text | High | ❌ |
| TC_RESP_003 | Mobile Layout | 1. View on 375x667 screen | Mobile-optimized layout, touch-friendly | High | ❌ |
| TC_RESP_004 | Navigation Responsive | 1. Resize browser window | Navigation adapts to screen size | Medium | ❌ |

---

## 3. Restaurant Discovery Test Cases

### 3.1 Restaurant Listing Page

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_REST_001 | Load Restaurants Page | 1. Navigate to /restaurants | Page loads with restaurant grid, search bar, filters | High | ❌ |
| TC_REST_002 | Restaurant Cards Display | 1. View restaurant cards | Each card shows: name, description, rating, cuisine, price, address | High | ❌ |
| TC_REST_003 | Restaurant Card Hover | 1. Hover over restaurant card | Card shows hover effect, shadow increases | Low | ❌ |
| TC_REST_004 | Restaurant Card Click | 1. Click on restaurant card | Card is clickable (if booking functionality) | Medium | ❌ |
| TC_REST_005 | Loading State | 1. Navigate to /restaurants with slow network | Loading skeleton cards displayed | Medium | ❌ |
| TC_REST_006 | Empty State | 1. Search for non-existent restaurant | "No restaurants found" message displayed | Medium | ❌ |

### 3.2 Restaurant Search

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_SEARCH_001 | Text Search | 1. Enter restaurant name in search bar<br>2. Press Enter | Matching restaurants displayed | High | ❌ |
| TC_SEARCH_002 | Cuisine Search | 1. Enter cuisine type in search bar<br>2. Press Enter | Restaurants with matching cuisine displayed | High | ❌ |
| TC_SEARCH_003 | Location Search | 1. Enter location in search bar<br>2. Press Enter | Restaurants in that location displayed | High | ❌ |
| TC_SEARCH_004 | Search with No Results | 1. Search for "xyz123"<br>2. Press Enter | "No restaurants found" message | Medium | ❌ |
| TC_SEARCH_005 | Clear Search | 1. Enter search term<br>2. Clear search field | All restaurants displayed | Medium | ❌ |
| TC_SEARCH_006 | Search Icon Click | 1. Enter search term<br>2. Click search icon | Search executed | Low | ❌ |

### 3.3 Restaurant Filtering

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_FILTER_001 | Cuisine Filter | 1. Select cuisine from dropdown<br>2. Apply filter | Only restaurants with selected cuisine shown | High | ❌ |
| TC_FILTER_002 | Price Range Filter | 1. Select price range from dropdown<br>2. Apply filter | Only restaurants in selected price range shown | High | ❌ |
| TC_FILTER_003 | Multiple Filters | 1. Apply cuisine filter<br>2. Apply price filter | Restaurants matching both criteria shown | High | ❌ |
| TC_FILTER_004 | Clear All Filters | 1. Apply multiple filters<br>2. Click "Clear Filters" | All filters reset, all restaurants shown | Medium | ❌ |
| TC_FILTER_005 | Filter with No Results | 1. Apply very specific filters | "No restaurants found" message | Medium | ❌ |

### 3.4 Restaurant Sorting

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_SORT_001 | Sort by Rating | 1. Select "Rating" from sort dropdown | Restaurants sorted by rating (highest first) | High | ❌ |
| TC_SORT_002 | Sort by Distance | 1. Enable location<br>2. Select "Distance" from sort dropdown | Restaurants sorted by distance (nearest first) | High | ❌ |
| TC_SORT_003 | Sort by Name | 1. Select "Name" from sort dropdown | Restaurants sorted alphabetically | Medium | ❌ |
| TC_SORT_004 | Sort with Filters | 1. Apply cuisine filter<br>2. Sort by rating | Filtered results sorted by rating | Medium | ❌ |

### 3.5 Location-Based Features

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_LOC_001 | Location Permission | 1. Navigate to /restaurants<br>2. Allow location access | Location enabled badge shown, nearby restaurants displayed | High | ❌ |
| TC_LOC_002 | Location Denied | 1. Navigate to /restaurants<br>2. Deny location access | All restaurants displayed, no location badge | Medium | ❌ |
| TC_LOC_003 | Distance Display | 1. Enable location<br>2. View restaurant cards | Distance badges shown on cards | Medium | ❌ |
| TC_LOC_004 | Nearby Search | 1. Enable location<br>2. Search for restaurants | Results include distance information | High | ❌ |

---

## 4. Restaurant Details Test Cases

### 4.1 Restaurant Information Display

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_DETAIL_001 | Restaurant Name | 1. View restaurant card | Restaurant name displayed prominently | High | ❌ |
| TC_DETAIL_002 | Restaurant Description | 1. View restaurant card | Description text displayed | High | ❌ |
| TC_DETAIL_003 | Rating Display | 1. View restaurant card | Star rating and numerical rating shown | High | ❌ |
| TC_DETAIL_004 | Review Count | 1. View restaurant card | Number of reviews displayed | Medium | ❌ |
| TC_DETAIL_005 | Price Range | 1. View restaurant card | Price range badge with appropriate color | High | ❌ |
| TC_DETAIL_006 | Cuisine Type | 1. View restaurant card | Cuisine badge displayed | Medium | ❌ |
| TC_DETAIL_007 | Address Display | 1. View restaurant card | Full address with map pin icon | High | ❌ |
| TC_DETAIL_008 | Phone Number | 1. View restaurant card | Phone number with phone icon | Medium | ❌ |
| TC_DETAIL_009 | Opening Hours | 1. View restaurant card | Opening hours with clock icon | Medium | ❌ |

---

## 5. Booking System Test Cases

### 5.1 Booking Modal

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_BOOK_001 | Open Booking Modal (Authenticated) | 1. Login as user<br>2. Click "Book Now" on restaurant card | Booking modal opens with form | High | ❌ |
| TC_BOOK_002 | Open Booking Modal (Guest) | 1. View as guest<br>2. Click "Sign in to Book" | Redirected to login page | High | ❌ |
| TC_BOOK_003 | Close Booking Modal | 1. Open booking modal<br>2. Click X button | Modal closes, returns to restaurant list | Medium | ❌ |
| TC_BOOK_004 | Modal Overlay Click | 1. Open booking modal<br>2. Click outside modal | Modal closes | Low | ❌ |

### 5.2 Booking Form

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_BOOK_005 | Date Selection | 1. Open booking modal<br>2. Select date | Date field populated, past dates disabled | High | ❌ |
| TC_BOOK_006 | Time Selection | 1. Open booking modal<br>2. Select time | Time field populated | High | ❌ |
| TC_BOOK_007 | Guest Count | 1. Open booking modal<br>2. Change guest count | Guest count updated (1-20 range) | High | ❌ |
| TC_BOOK_008 | Special Requests | 1. Open booking modal<br>2. Enter special requests | Text area accepts input | Medium | ❌ |
| TC_BOOK_009 | Form Validation | 1. Open booking modal<br>2. Submit without required fields | Validation errors displayed | High | ❌ |
| TC_BOOK_010 | Valid Booking Submission | 1. Fill all required fields<br>2. Click "Confirm Booking" | Booking created, success message, modal closes | High | ❌ |

### 5.3 Booking Management

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_BOOK_011 | View My Bookings | 1. Login as user<br>2. Navigate to /bookings | List of user's bookings displayed | High | ❌ |
| TC_BOOK_012 | Booking Details Display | 1. View booking card | Shows: restaurant, date, time, guests, status, amount | High | ❌ |
| TC_BOOK_013 | Cancel Booking | 1. View pending booking<br>2. Click "Cancel Booking"<br>3. Confirm cancellation | Booking cancelled, status updated | High | ❌ |
| TC_BOOK_014 | Booking Status Colors | 1. View different booking statuses | Status badges with appropriate colors | Medium | ❌ |
| TC_BOOK_015 | Empty Bookings | 1. Login as new user<br>2. Navigate to /bookings | "No bookings found" message with CTA | Medium | ❌ |

---

## 6. Error Handling Test Cases

### 6.1 Network Errors

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_ERROR_001 | Network Timeout | 1. Simulate slow network<br>2. Load restaurants page | Loading state, then error message | High | ❌ |
| TC_ERROR_002 | Server Error | 1. Simulate 500 error<br>2. Try to load data | Error message with retry option | High | ❌ |
| TC_ERROR_003 | Authentication Error | 1. Use expired token<br>2. Try to access protected route | Redirected to login page | High | ❌ |
| TC_ERROR_004 | GraphQL Errors | 1. Simulate GraphQL errors<br>2. Execute queries | Error messages displayed | Medium | ❌ |

### 6.2 Form Validation Errors

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_ERROR_005 | Login Validation | 1. Submit login with invalid data | Field-specific error messages | High | ❌ |
| TC_ERROR_006 | Registration Validation | 1. Submit registration with invalid data | Field-specific error messages | High | ❌ |
| TC_ERROR_007 | Booking Validation | 1. Submit booking with invalid data | Field-specific error messages | High | ❌ |

---

## 7. Performance Test Cases

### 7.1 Loading Performance

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_PERF_001 | Page Load Time | 1. Measure initial page load | Loads within 3 seconds | High | ❌ |
| TC_PERF_002 | Restaurant List Load | 1. Measure restaurants page load | Loads within 2 seconds | High | ❌ |
| TC_PERF_003 | Search Response Time | 1. Measure search query response | Results within 1 second | Medium | ❌ |
| TC_PERF_004 | Image Loading | 1. Check restaurant images | Images load progressively | Medium | ❌ |

### 7.2 Responsiveness

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_PERF_005 | Smooth Scrolling | 1. Scroll through restaurant list | Smooth 60fps scrolling | Medium | ❌ |
| TC_PERF_006 | Modal Animation | 1. Open/close booking modal | Smooth animations | Low | ❌ |
| TC_PERF_007 | Filter Response | 1. Apply filters quickly | Immediate response | Medium | ❌ |

---

## 8. Accessibility Test Cases

### 8.1 Keyboard Navigation

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_A11Y_001 | Tab Navigation | 1. Use Tab key to navigate | All interactive elements accessible | High | ❌ |
| TC_A11Y_002 | Enter Key Submit | 1. Press Enter in forms | Forms submit correctly | High | ❌ |
| TC_A11Y_003 | Escape Key Close | 1. Press Escape in modal | Modal closes | Medium | ❌ |
| TC_A11Y_004 | Arrow Key Navigation | 1. Use arrow keys in dropdowns | Dropdown options navigable | Medium | ❌ |

### 8.2 Screen Reader Support

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_A11Y_005 | Alt Text for Images | 1. Use screen reader<br>2. Navigate images | Alt text announced | High | ❌ |
| TC_A11Y_006 | Form Labels | 1. Use screen reader<br>2. Navigate forms | Labels announced with inputs | High | ❌ |
| TC_A11Y_007 | Status Messages | 1. Use screen reader<br>2. Trigger status changes | Status announced | Medium | ❌ |
| TC_A11Y_008 | Error Messages | 1. Use screen reader<br>2. Trigger errors | Error messages announced | High | ❌ |

---

## 9. Cross-Browser Test Cases

### 9.1 Browser Compatibility

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_BROWSER_001 | Chrome Compatibility | 1. Test all features in Chrome | All features work correctly | High | ❌ |
| TC_BROWSER_002 | Firefox Compatibility | 1. Test all features in Firefox | All features work correctly | High | ❌ |
| TC_BROWSER_003 | Safari Compatibility | 1. Test all features in Safari | All features work correctly | High | ❌ |
| TC_BROWSER_004 | Edge Compatibility | 1. Test all features in Edge | All features work correctly | High | ❌ |

---

## 10. Mobile Test Cases

### 10.1 Touch Interactions

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_MOBILE_001 | Touch Navigation | 1. Use touch gestures on mobile | Navigation works smoothly | High | ❌ |
| TC_MOBILE_002 | Touch Booking | 1. Book restaurant on mobile | Booking process works | High | ❌ |
| TC_MOBILE_003 | Touch Search | 1. Search restaurants on mobile | Search works correctly | High | ❌ |
| TC_MOBILE_004 | Touch Filters | 1. Apply filters on mobile | Filters work correctly | Medium | ❌ |

### 10.2 Mobile Layout

| Test Case ID | Test Case Name | Test Steps | Expected Result | Priority | Status |
|--------------|----------------|------------|-----------------|----------|--------|
| TC_MOBILE_005 | Mobile Menu | 1. Open mobile menu | Menu displays correctly | High | ❌ |
| TC_MOBILE_006 | Mobile Cards | 1. View restaurant cards on mobile | Cards fit screen properly | High | ❌ |
| TC_MOBILE_007 | Mobile Forms | 1. Fill forms on mobile | Forms are touch-friendly | High | ❌ |
| TC_MOBILE_008 | Mobile Modal | 1. Open booking modal on mobile | Modal displays correctly | Medium | ❌ |

---

## Test Execution Summary

### Priority Distribution
- **High Priority**: 45 test cases (Critical functionality)
- **Medium Priority**: 25 test cases (Important features)
- **Low Priority**: 10 test cases (Nice-to-have features)

### Test Categories
- **Authentication**: 14 test cases
- **Navigation**: 6 test cases
- **Restaurant Discovery**: 20 test cases
- **Booking System**: 11 test cases
- **Error Handling**: 7 test cases
- **Performance**: 7 test cases
- **Accessibility**: 8 test cases
- **Cross-Browser**: 4 test cases
- **Mobile**: 8 test cases

### Total Test Cases: 80

---

## Test Execution Instructions

1. **Setup Test Environment**
   - Install dependencies: `npm install`
   - Start development server: `npm run dev`
   - Ensure backend server is running
   - Prepare test data

2. **Execute Test Cases**
   - Run tests in priority order (High → Medium → Low)
   - Document results in Status column
   - Capture screenshots for failed tests
   - Log any bugs or issues found

3. **Test Data Requirements**
   - Test user accounts (regular user, admin user)
   - Sample restaurant data
   - Various booking scenarios
   - Different network conditions

4. **Reporting**
   - Track pass/fail status for each test case
   - Document any deviations from expected results
   - Create bug reports for failed tests
   - Generate test execution summary 