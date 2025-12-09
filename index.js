
  $(document).ready(function(){

    const STORAGE_KEY = 'todo_tasks_t1';
    let tasks = [];
    let editID = null;
    $("#taskDialog").dialog({
        title:"Task Box",
        draggable:true,
        resizable:true,
        modal: true,
        width: 800,
        minheight: 450,
        height: "auto",
        autoOpen:false,
        open: function (){
          setTimeout(() => $('#taskTitle').focus(), 500);
     },

        buttons: {
          "Save Task": function () {
            saveTask();
            $(this).dialog("close");
          },
          Cancel: function () {
            $(this).dialog("close");
          }
        }
      });

      $("#newTaskBtn").click(function (){
        $("#taskForm")[0].reset();
        $("#taskDialog").dialog("open");
      });

      function loadTasks(){
         const unparsed = localStorage.getItem(STORAGE_KEY);
         if(unparsed){
          tasks = JSON.parse(unparsed);

         } else{
          tasks = [];
         }
    }
      function saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));

      }
      function createElement(task){
        const $card = $('<div>').addClass('card').attr('data-id', task.id);
        const $titleRow = $('<div>').addClass('title-row').css({
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"

        });
        const $title = $('<div>').addClass('title').text(task.title);
        const $checkbox = $('<input>').attr("type", "checkbox").addClass("check-task").attr("data-id", task.id).prop("checked", task.checked);
        $titleRow.append($title,$checkbox)
        const $priority = $('<div>').addClass('prio').text(task.priority).css({
          fontSize: '12px',
          color:'rgba(0,0,0,0.4)',
          marginBottom : '7px',

        });

        const $desc  = $('<div>').addClass('desc').text(task.desc);
        const $actions = $('<div>').addClass('card-actions');
        const $editBtn = $('<button>').attr('type','button').addClass('btn-edit').attr('title','Edit').text('🖊');
        const $deleteBtn = $('<button>').attr('type','button').addClass('btn-delete').attr('title','Delete').text('🗑');

        $actions.append($editBtn, $deleteBtn);
        $card.append($titleRow, $priority, $desc, $actions);
        return $card;
        }
      function renderColumn(status){
        if(!status){
              $(".task-list").empty();
          tasks.forEach(t => {
            const listSelector = `.task-list[data-task="${t.status}"]`;
            const $list = $(listSelector);
            $list.append(createElement(t));
          })
          updateCount();
          return;
        }
        const $list = $(`.task-list[data-task="${status}"]`);
        $list.empty();
        tasks.filter(t => t.status === status).forEach(t => {         
          $list.append(createElement(t));
        })
        updateCount();
      } 
      function updateCount() {
      $('.col-count').each(function(){
          const $col = $(this).closest('.column');
          const $list = $col.find('.task-list');
          $(this).text($list.find('.card').length);
          });

        const total = tasks.length;
        const completed = tasks.filter(t=>t.status === 'done').length;
        const pending = total - completed;

        $('#countAll').text(total);
        $('#countCompleted').text(completed);
        $('#countPending').text(pending);
        $('#countsSummary').text(total + (total === 1 ? ' task' : ' tasks'))     
      }

      function saveTask() {
        const title = $('#taskTitle').val().trim();
        const desc  = $('#taskDesc').val().trim();
        const priority = $('#taskPriority').val();
        const status = $('#taskStatus').val();

        if (!title) {
        alert("Please enter the title");
        return;
      }

      if(editID){
        const index = tasks.findIndex(t => t.id === editID);
        const oldStatus = tasks[index].status;
        if (index > -1){
          tasks[index] = {
            ...tasks[index],
            title, desc, priority, status,
          };
        saveToStorage()
        if (oldStatus === status){
          renderColumn(status);
        }else{
          renderColumn(oldStatus);
          renderColumn(status);
        }

        }
        editID = null;
      } else {
        const newTask = {
        id: 't_' + Date.now() + '_' + Math.floor(Math.random()*1000),
        title, desc, priority, status,
        checked: false
        };
        tasks.push(newTask);
        saveToStorage();
        renderColumn(status);
        $("#taskForm")[0].reset();
      }
    }

    $(document).on("change", ".check-task", function(){
      const id = $(this).data('id');             
      const isChecked = $(this).is(':checked');
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      task.checked = isChecked;      
      saveToStorage();    

    });

    $(document).on("click", ".btn-delete", function(){
      const id = $(this).closest(".card").attr("data-id");
      if (!id) return;
      if(!confirm("Delete this task ?")) return;
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      const status = task.status;
      tasks = tasks.filter(t => t.id !== id);
      saveToStorage();
      renderColumn(status);
    });

    $(document).on('click', '.btn-edit', function(){
    const id = $(this).closest('.card').attr('data-id');
    const task = tasks.find(t=>t.id === id);
    if (!task) return;
    editID= id;
    $('#taskTitle').val(task.title);
    $('#taskDesc').val(task.desc);
    $('#taskPriority').val(task.priority);
    $('#taskStatus').val(task.status);
    $("#taskDialog").dialog("open");
  });

  $('#searchTo').on('input', function(){
    const q = $(this).val().trim().toLowerCase();
    $('.card').each(function(){
      const $taskCard = $(this);
      const text = ($taskCard.find('.title').text()).toLowerCase();
      $taskCard.toggle(text.includes(q));
    });
  });


  $('.taskbutton').click(function(){
    const label = $(this).text().trim().toLowerCase();
    if (label === 'all') {
      $('.task-list .card').show();
    } else if (label === 'pending') {
      $('.task-list .card').filter(function(){
        return $(this).closest('.task-list').data('task') === 'done';
      }).hide();
      $('.task-list .card').filter(function(){
        return $(this).closest('.task-list').data('task') !== 'done';
      }).show();
    } else if (label === 'completed') {
      $('.task-list .card').filter(function(){
        return $(this).closest('.task-list').data('task') === 'done';
      }).show();
      $('.task-list .card').filter(function(){
        return $(this).closest('.task-list').data('task') !== 'done';
      }).hide();
    }
  });

  $('#clearCompleted').click(function(){
    if (!confirm('Remove all completed tasks?')) return;
    tasks = tasks.filter(t => t.status !== 'done');
    saveToStorage();
    renderColumn("done");

  });

  $("#DltALl").click(function(){
    if(!confirm("Do you want to Delete all selected tasks ?")) return;
    const statusS = new Set(tasks.filter(t => t.checked).map(t => t.status));
    tasks = tasks.filter(t => !t.checked);
    saveToStorage();
    statusS.forEach(renderColumn)


  })
  loadTasks();
  ["todo", "inprogress", "done"].forEach(renderColumn);


    
  });