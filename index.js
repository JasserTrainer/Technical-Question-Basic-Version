//js hint version 6
//import Librarys
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
const express=require('express');
const mongoose=require('mongoose');
const session=require("express-session")
const passport=require("passport")
const passmong=require("passport-local-mongoose")
var cookieParser = require('cookie-parser')
var path = require('path');
var nodemailer = require('nodemailer');
const bodyparser=require("body-parser")
const multer=require('multer');
var app=express();
var login=false;
var role="";
var url="mongodb+srv://jasser:pkVys5Smv8Qyc1tf@clusterone.cwb9y.mongodb.net/IT-TecQuestion?retryWrites=true";
mongoose.connect(url, {
   useNewUrlParser: true,
   useCreateIndex: true,
   useUnifiedTopology: true,
   useFindAndModify: false
})
.then(()=>{
    console.log('Database Connected Success')
})
.catch((err)=>{
    console.log(`there is a problem with ${err.message}`);
    process.exit(-1)
});
app.set('view engine','ejs');
app.use(cookieParser())
app.use(express.static('/views'));
app.use(express.static('public'));
app.use(passport.initialize());
app.use(session({
      name:"WebSiteSession",
      secret: 'secret',
      resave: false,
      saveUninitialized:true,
    cookie:{
      name:"webcookies",
      maxAge:1000*60*60*6,
      sameSite:false,
      secure:false,
      httpOnly:false
    }
  }));
app.use(bodyparser.json());
app.use(bodyparser.urlencoded({extended:true}));
const storage=multer.diskStorage({
  destination:function(request,file,callback){
    callback(null,'public/uploads');
  },
  filename:function(request,file,callback){
  callback(null,Date.now() + file.originalname);
  },
  });
  //upload parameters
  const upload = multer({
    dest: storage,
    storage: storage,
    limits: {
      fileSize: 1024 * 1024*500,
      },
  });
  var session2;
/**
 * Now This Is Main Page Of Our Website
*/
//Admin Schema
const AdminSchema=new mongoose.Schema({
    name:String,
    email:String,
    password:String
  });
  //User
  const UserSchema=new mongoose.Schema({
    name:String,
    email:String,
    password:String
  });
  //Reviews
  const ReviewSchema=new mongoose.Schema({
    username:String,
    comment:String,
    rate:Number
  });
  //MainCategory
  const MainCategorySchema=new mongoose.Schema({
    nameofSection:String,
    about:String,
    imagePath:String,
    views:Number
  });
  //SubQategory
  const SubCategorySchema=new mongoose.Schema({
   name:String,
   imagePath:String,
   about:String,
   mainSectionId:String
  });
  //Question
  const QuestionSchema=new mongoose.Schema({
    mainSection:String,
    subSection:String,
    level:String,
    subject:String,
    qustionText:String,
    correctanswer:String,
    answers:[String]
  });
  //Link The Schema With Real Objects
const Admin=new mongoose.model("Admin",AdminSchema);
const User=new mongoose.model("User",UserSchema);
const Reviews=new mongoose.model("Reviews",ReviewSchema);
const MainCategory=new mongoose.model("MainCategory",MainCategorySchema);
const SubCategory=new mongoose.model(" SubCategory", SubCategorySchema);
const Question=new mongoose.model("Question",QuestionSchema);
var path2 = __dirname +'/views/';
    var date;
    var text="login";
    var routes="/login";

app.get("/",function(req,res){
res.render(path2+'(1)homepage.ejs',{
  name:text,
  path:routes
});
date=req.session;
});
app.post("/",function(req,res){
  var transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'joshaer17@gmail.com',
      pass: 'Z3160@jasser'
    }
  });
  var Text="Hello , This Is A Message From \t"+req.body.fname +
  "And He Say : \n"+req.body.comment+"\n and this is his email if you want to send special message for him : \t "+req.body.email;
  var mailOptions = {
    to: 'jasserbsman1@gmail.com',
    subject:req.body.lname,
    text:Text
  };
  transporter.sendMail(mailOptions, function(error, info){
    if (error) {
      console.log(error);
    }else {
      console.log('Email sent: ' + info.response);
      res.redirect("/")
    }
  });
});
//***************************************************************** */
//page number 2
app.get("/login",function(req,res){
res.render(path2+'(2)login.ejs',{
  name:text,
  path:routes
});
});
var holders;
app.post("/login",function(req,res){
holders=req.cookies;
if(req.body.role==="admin"){
  //Author Login
  Admin.findOne({email:req.body.useremail,
    password:req.body.password},function(err,data){
      if(data){
        login=true;
        holders.person=data;
        role="admin";
        text="Logout"
        routes="/logout"
        res.redirect("/admin")
      }else{
        console.log(err+"");
      }
    })

}else{
  //User Login
  User.findOne({email:req.body.useremail,
    password:req.body.password},function(err,data){
      if(data){
        res.redirect("/Main")
        login=true;
        text="Logout"
        routes="/logout"
        holders.person=data;
        role="user";
      }else{
        console.log(err+"");
      }
    })
}
});
//***************************************************************** */
app.get("/logout",function(req,res){
  login=false;
  role="";
  text="Login"
  routes="/login";
  res.redirect("/");
})
//***************************************************************** */
//page number 3
app.get("/signup",function(req,res){
  res.render(path2+'(3)signup.ejs',{
    name:text,
    path:routes
  });
  });
app.post("/signup",function(req,res){
  const newUserForWebSite= new User({
    name:req.body.fname + req.body.lname,
    email:req.body.email,
    password:req.body.password
  });
  User.collection.insert(newUserForWebSite,function(error,response){
    if(!error){
      console.log("Success")
      res.redirect("/login")
    }else{
      res.redirect("/signup")
    }
  });
});
//***************************************************************** */
//page number 4
app.get("/resetpass",function(req,res){
  res.render(path2+'(4)resetpass.ejs',{
    name:text,
    path:routes
  });
  });
app.post("/resetpass",function(req,res){
    if(req.body.pass===req.body.pass2){
      //Reset Operation
      User.updateOne({email:req.body.email},{$set:
        {
          password:req.body.pass2
        }
        },function(err,update){
        if(err){
          console.log("Error")
        //Failed
       }
      else{
        //Success
       return res.redirect("/login")
      }
      });

    }else{
      return res.redirect("/resetpass")
    }
});
//***************************************************************** */
//page number 5
app.get("/review",function(req,res){
  Reviews.find({},function(error,data){
    if(data){

      res.render(path2+'(5)seereviews.ejs',{
         comments:data,
          name:text,
          path:routes

      });
    }else{
      //error
    }
  })

});
app.post("/review",function(req,res){
});
    //***************************************************************** */
//page number 6
app.get("/AddReview",function(req,res){
  if(login===true &&role==="user"){
    res.render(path2+'(6)addreviews.ejs',{
      name:text,
      path:routes
    });
  }else{
    res.redirect("/login")
  }
});
app.post("/AddReview",function(req,res){
var name=holders.person.name;
var text=req.body.feedback;
var rate=req.body.rating;
const newReview= new Reviews({
  username:name,
  comment:text,
  rate:rate
});
Reviews.collection.insert(newReview,function(error,response){
  if(response){
    res.redirect("/")
  }else{
    console.log("Error")
  }
})
});
    //***************************************************************** */
  //page number 7
  var question=new Array();
  var sub= new Array ();
  var go="no";
  app.get("/Main",function(req,res){
    if(login===true &&role==="user"){
      MainCategory.find({},function(error,found){
        if(found){
          for (let v=0;v<found.length;v++){
            SubCategory.find({mainSectionId:found[v].id},function(error2,found2){
              if(found2){
                sub[v]=found2.length;
              }
            })
            Question.find({mainSection:found[v].id},function(error3,found3){
              if(found3){
                question[v]=found3.length;
              }
            })
          }
          MainCategory.find({},function(error,found5){
            if(found5){
              Question.find({},function(err,found6){
                if(found6){
                  return  res.render(path2+'(7)maincategory.ejs',{
                    sections:found5,
                    subCat:sub,
                    q:question,
                      name:text,
                      path:routes
                  });
                }
              })
            }
          })
        }else{
          console.log("Get Data Failed")
        }
      })
    }else{
      res.redirect("/login")
    }
  });
app.post("/Main",function(req,res){
});
//***************************************************************** */
  //page number 8
app.get("/SubCategory/:categoryid",function(req,res){
  //the main category
  //Database Query
  //name , image , about
  MainCategory.findOne({_id:req.params.categoryid},function(error3,found3){
    if(found3){
      v=found3.views;
      v++;
      res.app.set("mainName",found3.id);
      MainCategory.updateOne({_id:req.params.categoryid},{
        $set:{
          views:v
        }
      },function(error,update){
        if(error){

        }else{
            // Show The Sub Category
       }
      })
    }
  })
  SubCategory.find({mainSectionId:req.params.categoryid},function(error2,found12){
    if(found12){
       return res.render(path2+'(8)subcategory.ejs',{
        jobs:found12,
        name:text,
        path:routes
          });
      }
     })
  });
  app.post("/SubCategory",function(req,res){
    });
    //***************************************************************** */
  //page number 9
app.get("/Level/:subid",function(req,res){
  res.app.set("subName",req.params.subid);
  res.render(path2+'(9)userlevel.ejs',{
    name:text,
    path:routes
  });
  });
  app.post("/Level",function(req,res){

    });
    //***************************************************************** */
//page number 10
var quesnum=0;
var buttonText="Next";
var inexam=false;
var examquestions;
app.get("/exam",function(req,res){
  if(inexam==true){
   //display new question
   return res.render(path2+'(10)exam.ejs',{
    question:examquestions,
    next:buttonText,
    number:quesnum,
    name:text,
    path:routes
  });
  }else{
     examquestions=new Array(20);
    //get the question from data base
    Question.find({
    mainSection:res.app.get("mainName"),
    subSection:res.app.get("subName"),
    level:res.app.get("level"),
  },function(error,questions){
    if(questions){
       //for loop for fill 20 question for exam
       for(let o=0;o<20;o++){
        const initialRandom16 = Math.random();
        const multiplied16 = initialRandom16 *questions.length ;
        const answer16 = Math.floor(multiplied16);
        examquestions[o]=questions[answer16];
       }
      Question.find({},function(err,go){
        if(go){
         inexam=true;
         return res.render(path2+'(10)exam.ejs',{
           question:examquestions,
           next:buttonText,
           number:quesnum,
            name:text,
           path:routes
         });
        }
      })
    }
  });
  }
});
var myAnswers=new Array(20);
var index=0;
var result=0;
var generalCorrect=0,specifcCorrect=0,bacsicsCorrect=0;
var general=0,specifc=0,bacsics=0;
app.post("/exam",function(req,res){
   myAnswers[index]=req.body.examanswer;
    index++;
    quesnum++;
   if(quesnum<20){
    buttonText="Next";
    if(quesnum==19){
      buttonText="Submit & Finish"
    }
    res.redirect("/exam")
   }else{
     for(let f=0;f<20;f++){
       if(examquestions[f].subject=="general"){
         general++;
        if(myAnswers[f]==examquestions[f].correctanswer){
          result++;
          generalCorrect++;
        }else{

        }
       }else if(examquestions[f].subject=="basics"){
        bacsics++;
        if(myAnswers[f]==examquestions[f].correctanswer){
          result++;
          bacsicsCorrect++;
        }else{

        }
       }else if(examquestions[f].subject=="special"){
        specifc++;
        if(myAnswers[f]==examquestions[f].correctanswer){
          result++;
          specifcCorrect++;
        }else{

        }
       }
     }
     examquestions=[];
     inexam=false;
     buttonText="Next";
     quesnum=0;
     res.redirect("/result");
   }
});
//***************************************************************** */
  //page number 11
app.get("/result",function(req,res){
  res.render(path2+'(11)result.ejs',{
    mark:result,
    gt:general,
    bt:bacsics,
    st:specifc,
    gm:generalCorrect,
    bm:bacsicsCorrect,
    sm:specifcCorrect,
    name:text,
    path:routes
  });
  });
  app.post("/result",function(req,res){
   });
    //***************************************************************** */
  //page number 12
app.get("/admin",function(req,res){
  res.render(path2+'(12)admin.ejs',{
    name:text,
    path:routes
  });
  });
  app.post("/admin",function(req,res){

    });
    //***************************************************************** */
  //page number 13
var selected=""
app.get("/addsection/:where",function(req,res){
  var des="main";
  if(req.params.where=="main"){
   // add new Main Sections
   selected="main";
   return res.render(path2+'(13)addsection.ejs',{
    section:des,

      name:text,
      path:routes

  });
  }else{
    // add SubSections
    des="sub";
    selected="sub";
    MainCategory.find({},function(error,mains){
      if(mains){
      return res.render(path2+'(13)addsection.ejs',{
        section:des,
        sector:mains,

          name:text,
          path:routes

      });
      }
    })
  }
  });
app.post("/addsection",upload.fields([{
  name: 'poimage', maxCount: 1
}]),function(req,res){
  if(selected=="main"){
   //add new MainSection
   const maino=new MainCategory({
    nameofSection:req.body.sectionname,
    about:req.body.sectiondescription,
    imagePath:req.files.poimage[0].filename,
    views:0
  });
  MainCategory.collection.insert(maino,function(error,data){
    if(!error){
      res.redirect("/admin")
    }
  });
  }else{
  //add new Sub Section
  const subo=new SubCategory({
    name:req.body.sectionname,
    imagePath:req.files.poimage[0].filename,
    about:req.body.sectiondescription,
    mainSectionId:req.body.mainsections.trim(),
   });
   SubCategory.collection.insert(subo,function(error,data){
    if(!error){
      res.redirect("/admin")
    }
  });
  }
});
  //***************************************************************** */
//page number 14
app.get("/question",function(req,res){
 var x=res.app.get("mid")
      //Get All SubCategory
       SubCategory.find({mainSectionId:x},function(err,subs){
         if(subs){

          return res.render(path2+'(14)addquestion.ejs',{
            sub:subs,

              name:text,
              path:routes

          });
         }
       })

  });
app.post("/question",function(req,res){
  var y=res.app.get("mid")
  var tepo=new Array(4);
  const initialRandom16 = Math.random();
  const multiplied16 = initialRandom16 *4 ;
  const answer16 = Math.floor(multiplied16);
  var index=0;
  for(let veto=0;veto<4;veto++){
    if(veto==answer16){
      tepo[veto]=req.body.correct
    }
  }
  for(let ve=0;ve<4;ve++){
    if(ve==answer16){
    }else{
      tepo[ve]=req.body.wrong[index];
      ++index;
    }
  }
  const newq=new Question({
    mainSection:y,
    subSection:req.body.subSectionName,
    level:req.body.qlevel,
    subject:req.body.qsubject,
    qustionText:req.body.qtext,
    correctanswer:req.body.correct,
    answers:tepo
  });
  Question.collection.insert(newq,function(error,response){
    if(!error){
      res.redirect("/admin")
    }
  });
});
//***************************************************************** */
//Page 15
app.get("/select",function(req,res){
  MainCategory.find({},function(error,mains){
    if(mains){
     return  res.render(path2+'(15)selectMainSection.ejs',{
       main:mains,

        name:text,
        path:routes

     });
      }
    })
})
app.post("/select",function(req,res){
res.app.set("mid",req.body.mainSectionName)
res.redirect("/question")
})
app.get("/myLevel/:level",function(req,res){
  res.app.set("level",req.params.level);
  res.redirect("/exam")
});
//***************************************************************** */
//The Resipition of Our WebSite
app.listen("5000",function(){
console.log("Server Start Sucess Now You're With IT-Tec Question");
});
