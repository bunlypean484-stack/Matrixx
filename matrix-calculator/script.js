/* =================================
   MATRIX CALCULATOR
================================= */


/* Create matrix when page loads */

window.onload = function () {
    createMatrix();
};


/* =================================
   CREATE INPUT MATRIX
================================= */

function createMatrix() {

    const rows = Number(document.getElementById("rows").value);
    const cols = Number(document.getElementById("cols").value);

    const container = document.getElementById("matrixContainer");

    container.innerHTML = "";


    const wrapper = document.createElement("div");

    wrapper.className = "matrix-wrapper";


    /* Left bracket */

    const leftBracket = document.createElement("div");

    leftBracket.className = "bracket";

    leftBracket.innerHTML = "(";

    wrapper.appendChild(leftBracket);


    /* Matrix */

    const matrix = document.createElement("div");

    matrix.className = "matrix";

    matrix.style.gridTemplateColumns =
        `repeat(${cols + 1}, 65px)`;


    for (let i = 0; i < rows; i++) {

        for (let j = 0; j < cols + 1; j++) {

            const input = document.createElement("input");

            input.type = "number";

            input.step = "any";

            input.id = `cell-${i}-${j}`;

            input.placeholder = "0";


            matrix.appendChild(input);
        }
    }


    wrapper.appendChild(matrix);


    /* Right bracket */

    const rightBracket = document.createElement("div");

    rightBracket.className = "bracket";

    rightBracket.innerHTML = ")";

    wrapper.appendChild(rightBracket);


    container.appendChild(wrapper);
}


/* Change matrix size */

document.getElementById("rows").addEventListener(
    "change",
    createMatrix
);

document.getElementById("cols").addEventListener(
    "change",
    createMatrix
);


/* =================================
   GET MATRIX
================================= */

function getMatrix() {

    const rows =
        Number(document.getElementById("rows").value);

    const cols =
        Number(document.getElementById("cols").value);


    let matrix = [];


    for (let i = 0; i < rows; i++) {

        let row = [];


        for (let j = 0; j < cols + 1; j++) {

            const value =
                document.getElementById(
                    `cell-${i}-${j}`
                ).value;


            row.push(
                value === "" ? 0 : Number(value)
            );
        }


        matrix.push(row);
    }


    return matrix;
}


/* =================================
   DISPLAY MATRIX
================================= */

function matrixHTML(matrix) {

    let html =
        '<table class="result-matrix">';


    matrix.forEach(row => {

        html += "<tr>";

        row.forEach((value, index) => {

            if (index === row.length - 1) {

                html += `
                    <td>|</td>
                    <td>${formatNumber(value)}</td>
                `;

            } else {

                html += `
                    <td>${formatNumber(value)}</td>
                `;
            }

        });

        html += "</tr>";
    });


    html += "</table>";


    return html;
}


/* =================================
   FORMAT NUMBER
================================= */

function formatNumber(number) {

    if (Math.abs(number) < 0.00000001) {
        return "0";
    }

    return Number(number.toFixed(6));
}


/* =================================
   GAUSSIAN ELIMINATION
================================= */

function gaussianElimination(inputMatrix) {

    const matrix =
        inputMatrix.map(row => [...row]);


    const rows = matrix.length;

    const cols = matrix[0].length - 1;


    let steps = [];


    /* Save initial matrix */

    steps.push({
        title: "Initial augmented matrix",
        matrix: matrix.map(row => [...row])
    });


    let pivotRow = 0;


    for (let col = 0; col < cols; col++) {

        if (pivotRow >= rows) {
            break;
        }


        /* Find pivot */

        let maxRow = pivotRow;


        for (let i = pivotRow + 1; i < rows; i++) {

            if (
                Math.abs(matrix[i][col]) >
                Math.abs(matrix[maxRow][col])
            ) {

                maxRow = i;
            }
        }


        /* No pivot */

        if (
            Math.abs(matrix[maxRow][col]) <
            0.00000001
        ) {

            continue;
        }


        /* Swap rows */

        if (maxRow !== pivotRow) {

            [matrix[pivotRow], matrix[maxRow]] =
                [matrix[maxRow], matrix[pivotRow]];


            steps.push({
                title:
                    `Swap R${pivotRow + 1} ↔ R${maxRow + 1}`,
                matrix:
                    matrix.map(row => [...row])
            });
        }


        /* Eliminate rows below */

        for (
            let i = pivotRow + 1;
            i < rows;
            i++
        ) {

            if (
                Math.abs(matrix[i][col]) <
                0.00000001
            ) {
                continue;
            }


            const factor =
                matrix[i][col] /
                matrix[pivotRow][col];


            for (let j = col; j <= cols; j++) {

                matrix[i][j] -=
                    factor * matrix[pivotRow][j];
            }


            steps.push({

                title:
                    `R${i + 1} = R${i + 1} - (${formatNumber(factor)})R${pivotRow + 1}`,

                matrix:
                    matrix.map(row => [...row])
            });
        }


        pivotRow++;
    }


    /* =================================
       BACK SUBSTITUTION
    ================================= */

    let solution =
        new Array(cols).fill(0);


    for (let i = rows - 1; i >= 0; i--) {

        let pivot = -1;


        for (let j = 0; j < cols; j++) {

            if (
                Math.abs(matrix[i][j]) >
                0.00000001
            ) {

                pivot = j;
                break;
            }
        }


        /* Completely empty row */

        if (pivot === -1) {

            if (
                Math.abs(matrix[i][cols]) >
                0.00000001
            ) {

                return {
                    steps,
                    noSolution: true
                };
            }

            continue;
        }


        let value = matrix[i][cols];


        for (let j = pivot + 1; j < cols; j++) {

            value -=
                matrix[i][j] * solution[j];
        }


        solution[pivot] =
            value / matrix[i][pivot];
    }


    return {
        steps,
        solution
    };
}


/* =================================
   SOLVE
================================= */

function solveSystem() {

    const matrix = getMatrix();


    const result =
        gaussianElimination(matrix);


    const resultDiv =
        document.getElementById("result");


    let html = `
        <div class="result-card">

            <h2>Solution</h2>
    `;


    /* No solution */

    if (result.noSolution) {

        html += `
            <p class="solution">
                ❌ The system has no solution.
            </p>
        `;

    } else {

        result.solution.forEach(
            (value, index) => {

                const variable =
                    String.fromCharCode(
                        120 + index
                    );

                html += `
                    <div class="solution">
                        ${variable} =
                        <strong>
                            ${formatNumber(value)}
                        </strong>
                    </div>
                `;
            }
        );
    }


    /* Steps */

    html += `
        <h2 style="margin-top:30px;">
            Gaussian Elimination Steps
        </h2>
    `;


    result.steps.forEach((step, index) => {

        html += `
            <div class="step">

                <strong>
                    Step ${index + 1}:
                    ${step.title}
                </strong>

                ${matrixHTML(step.matrix)}

            </div>
        `;
    });


    html += "</div>";


    resultDiv.innerHTML = html;


    /* Scroll to result */

    resultDiv.scrollIntoView({
        behavior: "smooth"
    });
}


/* =================================
   EXAMPLE
================================= */

function loadExample() {

    document.getElementById("rows").value = 3;

    document.getElementById("cols").value = 3;


    createMatrix();


    const example = [

        [1, 2, 1, 11],

        [2, 1, 1, 12],

        [1, 3, 2, 17]

    ];


    example.forEach((row, i) => {

        row.forEach((value, j) => {

            document.getElementById(
                `cell-${i}-${j}`
            ).value = value;

        });

    });


    document.getElementById("result").innerHTML = "";
}


/* =================================
   CLEAR
================================= */

function clearMatrix() {

    const rows =
        Number(document.getElementById("rows").value);

    const cols =
        Number(document.getElementById("cols").value);


    for (let i = 0; i < rows; i++) {

        for (let j = 0; j < cols + 1; j++) {

            document.getElementById(
                `cell-${i}-${j}`
            ).value = "";
        }
    }


    document.getElementById("result").innerHTML = "";
}