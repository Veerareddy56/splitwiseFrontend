let loginForm=document.getElementById("loginForm");
let registerForm=document.getElementById("registerForm");
let register=document.getElementById("register");
let login=document.getElementById("login");
let loginBtn=document.getElementById("loginBtn");
let registerBtn=document.getElementById("registerBtn");
let homePage=document.getElementById("homePage");
let groups=document.getElementById("groups");
let groupDetailsView=document.getElementById("groupDetailsView");
let expenseDetailsView=document.getElementById("expenseDetailsView");
let createGroup=document.getElementById("createGroup");
let createExpense=document.getElementById("createExpense");
let groupForm=document.getElementById('groupForm');
let expenseForm=document.getElementById('expenseForm');
let balanceSheetMsg=document.getElementById("balanceSheetMsg");
let loginUser=null;
let backBtn=document.getElementById("backBtn");
let groupsBtn=document.getElementById("groupsBtn");
let profileBtn=document.getElementById("profileBtn");
let userProfile=document.getElementById("userProfile");
let backBtnVal=0;
let currentGroup=null;
let balanceSheet=null;
register.onclick=()=>{
    loginForm.style.display="none";
    registerForm.style.display="block";
}
login.onclick=()=>{
    registerForm.style.display="none";
    loginForm.style.display="block";
}
registerBtn.onclick=async()=>{
    let userName=document.getElementById("regUsername").value;
    let userMobile=document.getElementById("regMobile").value;
    if(userName==""||userMobile==""){
        alert("enter the valid data");
        return;
    }
    let userObject={userName,userMobile};
    let addUser=async()=>{
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/auth/register`,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(userObject)
        });
        if(response.status==201){
            registerForm.style.display="none";
            loginForm.style.display="block";
        }
        else{
            alert("Something went wrong!! try again");
        }

    }
    addUser();

}
loginBtn.onclick=async ()=>{
    let userName=document.getElementById("userName");
    let mobile=document.getElementById("mobile");
    let user={};
    if(userName.value==""||mobile.value==""){
        alert("Fill all the fields correctly");
        return;
    }
    user={
        "userName":userName.value,
        "userMobile":mobile.value
    }
    let loginStatus=await loginFetch(user);
    if(loginStatus=="ok"){
        alert("Log in successfully");
        loginForm.style.display="none";
        homePage.style.display="block";
        let user1=await getUser(mobile.value);
        if(user1!=null){
            displayHome(user1);
            loginUser=user1;
        }
    }
    else{
        alert("Invalid Credentials");
    }
    
}
let loginFetch=async (user)=>{
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/auth/login`,{
            method:"POST",
            headers:{
                'Content-Type':'application/json',
            },
            body:JSON.stringify(user)
        });
        if(!response.ok){
            throw new Error(`${response.status}`);
        }
        else{
            return "ok";
        }
    } catch (error) {
        console.log(error);
        return error;
    }
};
let getUser=async (userMobile)=>{
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/userMobile/${userMobile}`);
        if(!response.ok){
            return null;
        }
        let jsonResponse=await response.json();
        return jsonResponse;
    } catch (error) {
        console.log(error);
        return null;
    }
}
let displayHome=async(user)=>{
    backBtnVal=0;
    createExpense.disabled=false;
    groupsBtn.disabled=true;
    backBtn.style.display='none';
    let groupList= await getGroupList(user);
    if(groupList!=null&&groupList.length>0){
        balanceSheet=await getBalanceList(user);
        displayGroups(groupList);   
               
    }
}
let getGroupList=async(user)=>{
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/user/groups/${user.userId}`);
        if(!response.ok){
            return null;
        }
        let jsonResponse=await response.json();
        return jsonResponse;
    } catch (error) {
        return null;
    }
}
let getBalanceList=async(user)=>{
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/user/balanceSheet/${user.userId}`);
        if(!response.ok){
            return null;
        }
        if(response.status==204){
            return null;
        }
        let jsonResponse=await response.json();
        return jsonResponse;

    } catch (error) {
        console.log(error);
    }
}
function displayGroups(groupList){
    groups.style.display="block";
    groupDetailsView.style.display="none";
    expenseDetailsView.style.display="none";
    backBtn.style.display="none";
    createGroup.style.display="block";
    createExpense.style.display="block";
    balanceSheetMsg.style.display='block';
    userProfile.style.display="none";
    backBtnVal=1;
    currentGroup=null;
    if(balanceSheet!=null&&balanceSheet.totalYouOwe>0){
        balanceSheetMsg.innerText=`You owe ${balanceSheet.totalYouOwe}`;
    }
    else if(balanceSheet==null){
        balanceSheetMsg.innerHTML='';
    }
    else if(balanceSheet!=null){
        balanceSheetMsg.innerText=`You are owed ${balanceSheet.totalYouGetBack}`;
    }
    groups.innerHTML='';
    for(let group of groupList){
        let groupDiv=document.createElement('div');
        groupDiv.innerHTML=`<h3>${group.groupName}</h3>`;
        groups.append(groupDiv);
        groupDiv.addEventListener('click',()=>displayGroupDetails(group));
    }
        
    
}
function displayGroupDetails(group){
    groups.style.display="none";
    balanceSheetMsg.style.display='none';
    groupDetailsView.style.display="block";
    expenseDetailsView.style.display="none";
    backBtn.style.display="block";
    createGroup.style.display="none";
    createExpense.style.display="block";
    userProfile.style.display="none";
    backBtnVal=2;
    currentGroup=group.groupId;
    groupsBtn.disabled=false;
    // console.log(currentGroup);
    let grouDisplayView=document.createElement('div');
    grouDisplayView.innerHTML=`
    <h3>${group.groupName}</h3>
    <h4>${group.groupMembers.length} members</h4>`;
    if(group.expenseList.length==0){
        let addUserToGroupBtn=document.createElement('button');
        addUserToGroupBtn.textContent='add user';
        grouDisplayView.append(addUserToGroupBtn);
        addUserToGroupBtn.addEventListener('click',function(){
            let userFormDiv=document.createElement('div');
            userFormDiv.innerHTML=`
            <label for="userName2">Enter user name</label>
            <input type="text" id="userName2" recquired><br>
            <label for="userMobile">mobile</label>
            <input type="text" id="userMobile"><br>
            <button id="addUserBtn">add</button>`;
            grouDisplayView.append(userFormDiv);
            let addUserBtn=document.getElementById('addUserBtn');
            addUserBtn.addEventListener('click',function(){
                let userName=document.getElementById('userName2');
                let userMobile=document.getElementById('userMobile');
                if(userName.value==''||userMobile.value==''){
                    alert("fill all the fields");
                }
                let user={userName:userName.value,userMobile:userMobile.value};
                addUserToGroup(group.groupId,user);
                userName.value='';
                userMobile.value='';
                userFormDiv.style.display="none"; 
            })
        });
    }
    
    for(let i of group.expenseList){
        let expenseDiv=document.createElement('div');
        expenseDiv.innerHTML=`
        <h4>${i.description}</h4>
        <h4>${i.expenseAmount}</h4>`;
        grouDisplayView.append(expenseDiv);
       
        expenseDiv.addEventListener('click',()=>displayExpenseDetails(i));
    }
    groupDetailsView.innerHTML='';
    groupDetailsView.append(grouDisplayView);
}
function displayExpenseDetails(expense){
    groups.style.display="none";
    balanceSheetMsg.style.msg='none';
    groupDetailsView.style.display="none";
    expenseDetailsView.style.display="block";
    backBtn.style.display="block";
    createGroup.style.display="none";
    createExpense.style.display="none";
    userProfile.style.display="none";
    backBtnVal=3;
    let expenseDiv=document.createElement('div');
    expenseDiv.innerHTML=`
    <h4>${expense.description}</h4>
    <h4>Expense Amount :${expense.expenseAmount}</h4>
    <h4>${expense.paidByUser.userName} paid ${expense.expenseAmount}</h4>`;
    let splitDiv=document.createElement('div');
    for(let i of expense.splitDetails){
        let p=document.createElement('p');
        p.innerHTML=`<p>${i.user.userName} owes ${i.amountOwe}<p/>`;
        splitDiv.append(p);
    }
    expenseDiv.append(splitDiv);
    let deleteExpenseBtn=document.createElement("button");
    deleteExpenseBtn.textContent="delete"; 
    expenseDiv.append(deleteExpenseBtn);
    deleteExpenseBtn.addEventListener("click",()=>{
        deleteExpense(expense.expenseId);
    });
    expenseDetailsView.innerHTML='';
    expenseDetailsView.append(expenseDiv);
}
async function deleteExpense(expenseId) {
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/group/expense/${currentGroup}/${expenseId}`,{
            method:"DELETE",
            headers:{
                "Content-Type":"application/json"
            }
        });
        if(!response.ok){
            console.log("expense not found");
            return;
        }
        alert("Expense Deleted Successfully");
        displayHome(loginUser);   
    } catch (error) {
        console.log(error);
    }
    
}
backBtn.onclick= async()=>{
    if(backBtnVal==3){
        let group=await getGroupById(currentGroup)
        displayGroupDetails(group);
        return;
    }
    displayHome(loginUser);
}
async function getGroupById(groupId) {
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/group/${groupId}`);
        if(!response.ok){
            console.log('Something went wrong');
            return;
        }
        let jsonResponse=await response.json();
        return jsonResponse;
        
    } catch (error) {
        console.log(error);
    }
    
}
createGroup.addEventListener('click',()=>createNewGroup());
function createNewGroup(){
    groupForm.style.display="block";
    let groupName=document.getElementById('groupName');
    let createGroupBtn=document.getElementById('createGroupBtn');
    createGroupBtn.addEventListener('click',()=>{
        if(groupName.value==''){
            alert("enter the valid group name");
            return;
        }
        let groupObject={groupName:groupName.value};
        createGroupFetch(groupObject);
    });

}
async function createGroupFetch(groupObject) {
    console.log('hello')
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/group`,{
            method:'POST',
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify(groupObject)
        });
        if(!response.ok){
            console.log('Something went wrong');
            return;
        }
        let jsonResponse=await response.json();
        console.log(jsonResponse);
        addUserToGroup(jsonResponse,loginUser);
        alert("Group Created Successfully");
        groupName.value='';
        groupForm.style.display="none";
    } catch (error) {
        console.log(error);
    }    
}
async function addUserToGroup(groupId,user){
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/group/user/${groupId}`,{
            method:"POST",
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify(user)
        });
        if(!response.ok){
            console.log(error);
            return;
        }
        displayHome(loginUser);
        alert('User added successfully');
    } catch (error) {
        console.log(error);
    }
}
createExpense.addEventListener('click',()=>{
    if(currentGroup==null){
        alert('select a group');
        return;
    }
    createExpenseForm();
});
function createExpenseForm(){
    expenseForm.style.display='block';
    createExpense.disabled=true;
    let expenseCreateBtn=document.getElementById('expenseCreateBtn');
    let cancelExpense=document.getElementById("cancelExpense");
    expenseCreateBtn.addEventListener('click',()=>createNewExpense());
    cancelExpense.addEventListener("click",()=>{
        description.value='';
        expenseAmount.value='';
        paidByUserId.value='';
        splitType.value='';
        expenseForm.style.display='none';
    });
}
function createNewExpense(){
    let description=document.getElementById('description');
    let expenseAmount=document.getElementById('expenseAmount');
    let paidByUserName=document.getElementById('paidByUserName');
    let splitType=document.getElementById('splitType');
    if(description.value==''||expenseAmount.value==''||paidByUserName==''||splitType==''){
        alert('fill all the fields');
        return;
    }
    expenseObject={
        description:description.value,
        expenseAmount:expenseAmount.value,
        paidByUser:{userName:paidByUserName.value},
        splitType:splitType.value
    }
    createNewExpenseFetch(expenseObject);
    description.value='';
    expenseAmount.value='';
    paidByUserName.value='';
    splitType.value='';
    expenseForm.style.display='none';


}
async function createNewExpenseFetch(expenseObject){
    try {
        let response=await fetch(`https://splitwise-app-zf65.onrender.com/api/group/expense/${currentGroup}`,{
            method:'POST',
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify(expenseObject)
        });
        if(!response.ok){
            console.log('something went wrong');
            return;
        }
        alert('Expense created successfully');
        displayHome(loginUser);
    } catch (error) {
        console.log(error);
    }
}
groupsBtn.addEventListener('click',()=>{displayHome(loginUser)});
profileBtn.addEventListener('click',()=>{
    displayUserProfile();
});
function displayUserProfile(){
    groups.style.display="none";
    balanceSheetMsg.style.msg='none';
    groupDetailsView.style.display="none";
    expenseDetailsView.style.display="none";
    backBtn.style.display="none";
    createGroup.style.display="none";
    createExpense.style.display="none";
    userProfile.style.display="block";
    groupsBtn.disabled=false;
    userProfile.innerHTML=`
    <h3>${loginUser.userName}</h3>
    <h4>userId:${loginUser.userId}</h4>
    <p>mobile:${loginUser.userMobile}</p>`;
}


