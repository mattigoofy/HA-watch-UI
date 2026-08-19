function remove_if_states_with_condition(str, condition) {
  const match = str.match(/\{%-?\s*if\s+.*?-?%\}(.*?)\{%-?\s*else\s*-?%\}(.*?)\{%-?\s*endif\s*-?%\}/s);
  if (!match) return str;
  return condition ? match[1] : match[2];
}

function remove_if_states(str) {
  return str.replace(
    /\{%-?\s*if\s+.*?-?%\}(.*?)\{%-?\s*else\s*-?%\}.*?\{%-?\s*endif\s*-?%\}/gs,
    '$1'
  );
}

function replace_state_expressions(str) {
  let number = 20; // just a placeholder for now
  // return str.replace(/{{states\.[^\.]+\.[^\.]+\.state}}/g, number.toString());
  return str.replace(/{{[^\.]+}}/g, number.toString());
}

function remove_jinja_to_placeholder(str, placeholder = '20') {
  str = str.replace(/\{#.*?#\}/gs, '');
  str = str.replace(/\{%-?\s*.*?\s*-?%\}/gs, '');
  str = str.replace(/\{\{.*?\}\}/gs, placeholder);
  return str;
}

let splitted_template = [];

function populateVersions() {
  const versionBar = document.getElementById('version-bar');
  versionBar.innerHTML = '';
  splitted_template.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.textContent = `${i + 1}`;
    btn.value = i;
    btn.classList.add('version-btn');
    if (i === 0) {
      btn.classList.add('active');
    }
    btn.addEventListener('click', () => {
      updateDisplay(i);
      // Update active state
      document.querySelectorAll('.version-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
    versionBar.appendChild(btn);
  });
}

function updateDisplay(versionIndex) {
  const vis_template = document.querySelector('#vis-template .inner-padded');
  vis_template.innerHTML = splitted_template[versionIndex] || 'Empty';
}

fetch('./template-demo.txt')
  .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.text();
    })
  .then(data => {
    let template = data;

    const splitter = '{%- if states.input_number.template_versie.state == '
    const templateParts = template.split(splitter);
    splitted_template = templateParts;
    splitted_template.splice(0, 1);

    // get error message:
    const splitter_error = "{%- else -%}";
    const lastElementIndex = splitted_template.length - 1;
    const lastElement = splitted_template[lastElementIndex];
    let index_error = lastElement.lastIndexOf(splitter_error);
    
    if (index_error !== -1) {
        let error_message = lastElement.slice(index_error + splitter_error.length);
        let index_endif = error_message.indexOf("{%- endif -%}");
        if (index_endif !== -1) {
            error_message = error_message.slice(0, index_endif); // Extract error message
        }
        
        splitted_template.push(error_message);
        
        // Remove the error message part from the last element
        splitted_template[lastElementIndex] = lastElement.slice(0, index_error);
    }

    for (let i=0; i<splitted_template.length-1; i++) {
      let index_start = splitted_template[i].indexOf("\n");
      splitted_template[i] = splitted_template[i].slice(index_start+2, -1); // Remove everything before + 2 \n 

      splitted_template[i] = remove_if_states(splitted_template[i])
      splitted_template[i] = remove_jinja_to_placeholder(splitted_template[i])

      let index_else = splitted_template[i].indexOf("{%- else -%}");
      splitted_template[i] = splitted_template[i].slice(0, index_else); // Remove everything after + {%- else -%} 

      splitted_template[i] = splitted_template[i][0] == "\n"? splitted_template[i].slice(1,-1): splitted_template[i];
      // console.log(splitted_template[i])

      splitted_template[i] = splitted_template[i].replaceAll("\n", "<br>");
    }

    populateVersions();
    updateDisplay(0);
  })
  .catch(err => {
     console.error('Error loading template:', err);
  });
