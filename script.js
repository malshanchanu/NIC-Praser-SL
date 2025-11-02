function parseID() {
    const idNumber = document.getElementById('idNumber').value.trim();
    
    // Clear previous results
    document.getElementById('error').classList.remove('show');
    document.getElementById('result').classList.remove('show');
    
    if (!idNumber) {
        showError('Please enter a NIC number');
        return;
    }
    
    try {
        const parsedData = parseSriLankaID(idNumber);
        displayResult(parsedData);
    } catch (error) {
        showError(error.message);
    }
}

function parseSriLankaID(id) {
    id = id.toUpperCase().replace(/\s/g, '');
    
    let year, days, isOldFormat;
    
    if (/^\d{9}[VX]$/.test(id)) {
        isOldFormat = true;
        year = parseInt(id.substring(0, 2));
        days = parseInt(id.substring(2, 5));
        year += (year >= 0 && year <= 25) ? 2000 : 1900;
    } else if (/^\d{12}$/.test(id)) {
        isOldFormat = false;
        year = parseInt(id.substring(0, 4));
        days = parseInt(id.substring(4, 7));
    } else {
        throw new Error('Invalid Sri Lankan NIC format. Use old (9 digits + V/X) or new (12 digits) format.');
    }
    
     const isFemale = days > 500;
    const actualDays = isFemale ? days - 500 : days;
    
     if (actualDays < 1 || actualDays > 366) {
        throw new Error('Invalid day of year in NIC');
    }
    
     const dob = getDOBFromDayOfYear(year, actualDays);
    
    return {
        'NIC Number': id,
        'Format': isOldFormat ? 'Old Format (9+V/X)' : 'New Format (12 digits)',
        'Date of Birth': dob.toLocaleDateString('en-GB'),
        'Gender': isFemale ? 'Female' : 'Male',
        'Age': calculateAge(dob) + ' years'
    };
}

function getDOBFromDayOfYear(year, dayOfYear) {
    const isLeap = isLeapYear(year);
    const monthDays = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    
    let remainingDays = dayOfYear;
    let monthIndex = 0;
    
    while (remainingDays > monthDays[monthIndex] && monthIndex < 11) {
        remainingDays -= monthDays[monthIndex];
        monthIndex++;
    }
    
    const dayOfMonth = remainingDays - 1;
    
    if (dayOfMonth === 0) {
        if (monthIndex === 0) {
            return new Date(year - 1, 11, 31);
        } else {
            monthIndex--;
            return new Date(year, monthIndex, monthDays[monthIndex]);
        }
    }
    
    return new Date(year, monthIndex, dayOfMonth);
}

function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

function calculateAge(dob) {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
    }
    return age;
}

function displayResult(data) {
    const resultDiv = document.getElementById('result');
    let html = '';
    
    for (const [key, value] of Object.entries(data)) {
        html += `
            <div class="result-item">
                <span class="result-label">${key}:</span>
                <span class="result-value">${value}</span>
            </div>
        `;
    }
    
    resultDiv.innerHTML = html;
    resultDiv.classList.add('show');
}

function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = '❌ ' + message;
    errorDiv.classList.add('show');
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('idNumber').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            parseID();
        }
    });
});